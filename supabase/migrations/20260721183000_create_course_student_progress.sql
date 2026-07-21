-- Read-only per-course student progress for assigned instructors and admins.
-- No underlying table policy is broadened: this security-definer RPC returns
-- only aggregate progress fields after enforcing live caller authorization.

create index if not exists lms_quiz_attempts_course_idx
on public.lms_quiz_attempts (course_id);

create index if not exists lms_certificates_course_idx
on public.lms_certificates (course_id);

create index if not exists enrollments_programme_idx
on public.enrollments (programme_id);

create or replace function public.get_course_student_progress(p_course_id uuid)
returns table (
  student_id uuid,
  full_name text,
  email text,
  total_lessons bigint,
  completed_lessons bigint,
  quizzes jsonb,
  certificate_issued boolean,
  last_activity_at timestamptz
)
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_caller_id uuid := auth.uid();
  v_caller_role text := coalesce(public.current_user_role()::text, '');
  v_programme_id uuid;
begin
  if v_caller_id is null then
    raise exception 'You must be signed in to view course progress.'
      using errcode = '42501';
  end if;

  if v_caller_role not in ('admin', 'super_admin') then
    if v_caller_role <> 'instructor'
      or not exists (
        select 1
        from public.lms_course_instructors assignment
        where assignment.course_id = p_course_id
          and assignment.instructor_id = v_caller_id
      )
    then
      raise exception 'You are not authorized to view progress for this course.'
        using errcode = '42501';
    end if;
  end if;

  select course.programme_id
  into v_programme_id
  from public.lms_courses course
  where course.id = p_course_id;

  if not found then
    raise exception 'Course not found.' using errcode = '22023';
  end if;

  return query
  with course_lessons as (
    select lesson.id
    from public.lms_lessons lesson
    join public.lms_modules module on module.id = lesson.module_id
    where module.course_id = p_course_id
  ),
  course_quizzes as (
    select quiz.id, quiz.title
    from public.lms_quizzes quiz
    where quiz.course_id = p_course_id
      and quiz.is_published = true
  ),
  roster as (
    select
      enrollment.applicant_id as student_id,
      profile.full_name,
      profile.email
    from public.enrollments enrollment
    join public.profiles profile on profile.id = enrollment.applicant_id
    where enrollment.programme_id = v_programme_id
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
      and profile.role = 'student'
  ),
  completion_summary as (
    select
      completion.student_id,
      count(*) as completed_count,
      max(completion.completed_at) as last_completed_at
    from public.lesson_completions completion
    where completion.lesson_id in (select lesson.id from course_lessons lesson)
    group by completion.student_id
  ),
  attempt_summary as (
    select
      attempt.student_id,
      attempt.quiz_id,
      max(attempt.score) as best_score,
      bool_or(attempt.passed) as passed,
      max(attempt.submitted_at) as last_submitted_at
    from public.lms_quiz_attempts attempt
    where attempt.course_id = p_course_id
    group by attempt.student_id, attempt.quiz_id
  ),
  quiz_summary as (
    select
      roster_student.student_id,
      coalesce(
        jsonb_agg(
          jsonb_build_object(
            'quiz_id', quiz.id,
            'title', quiz.title,
            'attempted', attempt.quiz_id is not null,
            'best_score', attempt.best_score,
            'passed', coalesce(attempt.passed, false)
          )
          order by quiz.title, quiz.id
        ) filter (where quiz.id is not null),
        '[]'::jsonb
      ) as quizzes,
      max(attempt.last_submitted_at) as last_quiz_at
    from roster roster_student
    left join course_quizzes quiz on true
    left join attempt_summary attempt
      on attempt.student_id = roster_student.student_id
     and attempt.quiz_id = quiz.id
    group by roster_student.student_id
  )
  select
    roster_student.student_id,
    roster_student.full_name,
    roster_student.email,
    (select count(*) from course_lessons)::bigint as total_lessons,
    coalesce(completion.completed_count, 0)::bigint as completed_lessons,
    coalesce(quiz.quizzes, '[]'::jsonb) as quizzes,
    certificate.id is not null as certificate_issued,
    greatest(completion.last_completed_at, quiz.last_quiz_at) as last_activity_at
  from roster roster_student
  left join completion_summary completion
    on completion.student_id = roster_student.student_id
  left join quiz_summary quiz
    on quiz.student_id = roster_student.student_id
  left join public.lms_certificates certificate
    on certificate.student_id = roster_student.student_id
   and certificate.course_id = p_course_id
  order by coalesce(roster_student.full_name, roster_student.email), roster_student.student_id;
end;
$$;

revoke all on function public.get_course_student_progress(uuid) from public;
revoke all on function public.get_course_student_progress(uuid) from anon;
grant execute on function public.get_course_student_progress(uuid) to authenticated;

comment on function public.get_course_student_progress(uuid) is
  'Returns read-only per-student course progress to admins/super-admins or the course assigned instructor.';

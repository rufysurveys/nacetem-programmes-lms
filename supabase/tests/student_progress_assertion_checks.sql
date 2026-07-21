-- Assertion-based Student Progress Tracking verification.
-- NON-PRODUCTION ONLY. Run this entire file as one SQL Editor action after
-- 20260721183000_create_course_student_progress.sql. It discovers staging
-- actors without printing identities and performs no persistent data writes.

begin;

create temporary table student_progress_test_ids (
  course_id uuid not null,
  instructor_id uuid not null,
  student_id uuid not null,
  admin_id uuid not null,
  other_course_id uuid not null,
  expected_roster_count bigint not null,
  published_quiz_count bigint not null
) on commit drop;

with assigned_course as (
  select assignment.course_id, assignment.instructor_id, course.programme_id
  from public.lms_course_instructors assignment
  join public.profiles instructor
    on instructor.id = assignment.instructor_id
   and instructor.role = 'instructor'
  join public.lms_courses course on course.id = assignment.course_id
  order by assignment.course_id, assignment.instructor_id
  limit 1
),
test_actors as (
  select
    assigned.course_id,
    assigned.instructor_id,
    student.id as student_id,
    administrator.id as admin_id,
    coalesce(other_course.id, gen_random_uuid()) as other_course_id,
    (
      select count(*)
      from public.enrollments enrollment
      join public.profiles profile on profile.id = enrollment.applicant_id
      where enrollment.programme_id = assigned.programme_id
        and enrollment.status = 'active'
        and enrollment.lms_access_granted = true
        and profile.role = 'student'
    ) as expected_roster_count,
    (
      select count(*)
      from public.lms_quizzes quiz
      where quiz.course_id = assigned.course_id
        and quiz.is_published = true
    ) as published_quiz_count
  from assigned_course assigned
  cross join lateral (
    select profile.id
    from public.profiles profile
    where profile.role = 'student'
    order by profile.id
    limit 1
  ) student
  cross join lateral (
    select profile.id
    from public.profiles profile
    where profile.role in ('admin', 'super_admin')
    order by profile.role, profile.id
    limit 1
  ) administrator
  left join lateral (
    select course.id
    from public.lms_courses course
    where not exists (
      select 1
      from public.lms_course_instructors assignment
      where assignment.course_id = course.id
        and assignment.instructor_id = assigned.instructor_id
    )
    order by course.id
    limit 1
  ) other_course on true
)
insert into student_progress_test_ids
select * from test_actors;

grant select on student_progress_test_ids to authenticated;

create function pg_temp.assert_true(p_condition boolean, p_failure_message text)
returns void
language plpgsql
as $$
begin
  if p_condition is distinct from true then
    raise exception 'ASSERTION FAILED: %', p_failure_message;
  end if;
end;
$$;

do $$
declare
  temporary_schema name;
begin
  select namespace.nspname
  into temporary_schema
  from pg_namespace namespace
  where namespace.oid = pg_my_temp_schema();

  execute format('grant usage on schema %I to authenticated', temporary_schema);
end;
$$;

grant execute on function pg_temp.assert_true(boolean, text) to authenticated;

select pg_temp.assert_true(
  (select count(*) from student_progress_test_ids) = 1,
  'staging prerequisites missing: require an assigned instructor/course, a student, and an admin/super_admin'
);

-- 1. Function security metadata and grants are restrictive.
select pg_temp.assert_true(
  exists (
    select 1
    from pg_proc procedure
    join pg_namespace namespace on namespace.oid = procedure.pronamespace
    where namespace.nspname = 'public'
      and procedure.proname = 'get_course_student_progress'
      and procedure.prosecdef = true
      and procedure.provolatile = 's'
      and array_to_string(procedure.proconfig, ',') in ('search_path=', 'search_path=""')
  ),
  'RPC must be security definer, stable, with an empty search_path'
);
select pg_temp.assert_true(
  has_function_privilege('authenticated', 'public.get_course_student_progress(uuid)', 'EXECUTE')
    and not has_function_privilege('anon', 'public.get_course_student_progress(uuid)', 'EXECUTE'),
  'RPC execute grants must allow authenticated and reject anon'
);

-- 2. Assigned instructor receives exactly the eligible programme roster.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', (select instructor_id from student_progress_test_ids)::text,
    'role', 'authenticated'
  )::text,
  true
);
select pg_temp.assert_true(
  (select count(*) from public.get_course_student_progress(
    (select course_id from student_progress_test_ids)
  )) = (select expected_roster_count from student_progress_test_ids),
  'assigned instructor roster count did not match active LMS-enabled students'
);

-- 3. Lesson counts are bounded and every published quiz gets a status,
-- including not-attempted quizzes.
select pg_temp.assert_true(
  not exists (
    select 1
    from public.get_course_student_progress(
      (select course_id from student_progress_test_ids)
    ) progress
    where progress.completed_lessons < 0
       or progress.completed_lessons > progress.total_lessons
       or jsonb_array_length(progress.quizzes)
          <> (select published_quiz_count from student_progress_test_ids)
  ),
  'progress counts were invalid or a published quiz status was omitted'
);

-- 4. Quiz JSON never exposes questions, options, answers, or answer keys.
select pg_temp.assert_true(
  not exists (
    select 1
    from public.get_course_student_progress(
      (select course_id from student_progress_test_ids)
    ) progress
    cross join lateral jsonb_array_elements(progress.quizzes) quiz
    where quiz ?| array['question', 'questions', 'options', 'answers', 'answer_key', 'correct_option_index']
  ),
  'quiz progress JSON exposed restricted assessment content'
);
reset role;

-- 5. The same instructor is rejected for a course without their assignment.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', (select instructor_id from student_progress_test_ids)::text,
    'role', 'authenticated'
  )::text,
  true
);
do $$
begin
  begin
    perform public.get_course_student_progress(
      (select other_course_id from student_progress_test_ids)
    );
    raise exception 'ASSERTION FAILED: unassigned instructor unexpectedly received progress';
  exception
    when others then
      if sqlerrm = 'ASSERTION FAILED: unassigned instructor unexpectedly received progress' then
        raise;
      end if;
      if sqlstate <> '42501' then
        raise exception 'ASSERTION FAILED: expected authorization SQLSTATE 42501, got %: %', sqlstate, sqlerrm;
      end if;
  end;
end;
$$;
reset role;

-- 6. Students cannot call the staff-only RPC.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', (select student_id from student_progress_test_ids)::text,
    'role', 'authenticated'
  )::text,
  true
);
do $$
begin
  begin
    perform public.get_course_student_progress(
      (select course_id from student_progress_test_ids)
    );
    raise exception 'ASSERTION FAILED: student unexpectedly received staff progress';
  exception
    when others then
      if sqlerrm = 'ASSERTION FAILED: student unexpectedly received staff progress' then
        raise;
      end if;
      if sqlstate <> '42501' then
        raise exception 'ASSERTION FAILED: expected student denial SQLSTATE 42501, got %: %', sqlstate, sqlerrm;
      end if;
  end;
end;
$$;
reset role;

-- 7. Admin can view the same course and gets the same eligible roster count.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', (select admin_id from student_progress_test_ids)::text,
    'role', 'authenticated'
  )::text,
  true
);
select pg_temp.assert_true(
  (select count(*) from public.get_course_student_progress(
    (select course_id from student_progress_test_ids)
  )) = (select expected_roster_count from student_progress_test_ids),
  'admin roster count did not match the eligible course roster'
);
reset role;

-- 8. An anonymous caller cannot execute the RPC at all.
set local role anon;
do $$
begin
  begin
    perform public.get_course_student_progress(gen_random_uuid());
    raise exception 'ASSERTION FAILED: anonymous caller unexpectedly executed progress RPC';
  exception
    when others then
      if sqlerrm = 'ASSERTION FAILED: anonymous caller unexpectedly executed progress RPC' then
        raise;
      end if;
      if sqlstate <> '42501' then
        raise exception 'ASSERTION FAILED: expected anon denial SQLSTATE 42501, got %: %', sqlstate, sqlerrm;
      end if;
  end;
end;
$$;
reset role;

rollback;

select 'PASS — all 8 Student Progress assertion checks passed' as result;

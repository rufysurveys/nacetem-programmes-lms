-- Course-to-instructor assignment. This is the basis for scoping instructor
-- forum moderation to only the courses an instructor is actually assigned
-- to. Requires 'instructor' to already be committed to public.user_role
-- (see 20260711130000_add_instructor_role.sql, which must run first).

create table public.lms_course_instructors (
  course_id uuid not null references public.lms_courses(id) on delete cascade,
  instructor_id uuid not null references public.profiles(id) on delete cascade,
  assigned_at timestamptz not null default now(),
  primary key (course_id, instructor_id)
);

create index lms_course_instructors_instructor_idx
on public.lms_course_instructors (instructor_id);

alter table public.lms_course_instructors enable row level security;

-- Only admins/super_admins may create or remove course-instructor
-- assignments. Instructors cannot assign themselves to a course, which
-- prevents self-escalation of moderation authority via this table.
--
-- The WITH CHECK clause additionally requires the assigned profile to
-- currently hold the 'instructor' role. Without this, an admin could
-- (mistakenly or otherwise) insert an applicant, student, admissions
-- officer, or finance officer into this table, and can_access_course_forum()/
-- is_forum_moderator_for_course() would grant that account forum access and
-- moderator authority purely from the row's existence. This is a
-- Codex-confirmed Critical finding (C-01); the corresponding live-role check
-- added to both functions in 20260711150000_add_instructor_forum_moderation.sql
-- is the second, self-healing half of this fix — it re-verifies the
-- assigned profile's role on every access, not just at insert time.
create policy "Admins can manage course instructor assignments"
on public.lms_course_instructors for all to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'))
with check (
  public.current_user_role()::text in ('admin', 'super_admin')
  and exists (
    select 1 from public.profiles assignee
    where assignee.id = instructor_id
      and assignee.role = 'instructor'
  )
);

-- An instructor may read their own assignment rows, to discover which
-- courses they are assigned to (used by the instructor course list page).
create policy "Instructors can read own assignments"
on public.lms_course_instructors for select to authenticated
using (instructor_id = auth.uid());

-- public.lms_courses (supabase/migrations/20260630110000_create_lms_courses_modules_lessons.sql)
-- previously only allowed admins/super_admins (all access) or enrolled
-- students (read access) to see a course row. Without this policy, an
-- assigned instructor could moderate a course's forum (per the RLS added in
-- 20260711150000_add_instructor_forum_moderation.sql) but the course-detail
-- fetch that the forum page uses to show the course title would return
-- nothing for them, since it queries lms_courses directly and relies on
-- lms_courses' own RLS. This policy closes that gap with a narrow,
-- select-only grant scoped to the instructor's own assignment — it does not
-- grant instructors access to lms_modules, lms_lessons, or lms_quizzes,
-- which remain enrolled-student/admin-only.
create policy "Instructors can read assigned courses"
on public.lms_courses for select to authenticated
using (
  exists (
    select 1 from public.lms_course_instructors assignment
    where assignment.course_id = lms_courses.id
      and assignment.instructor_id = auth.uid()
  )
);

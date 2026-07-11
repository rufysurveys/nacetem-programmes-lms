-- Extends the course forum so an instructor can access and moderate the
-- forum of any course they are assigned to (via public.lms_course_instructors),
-- without granting them authority over courses they are not assigned to.
-- Global moderator authority (admin/super_admin, unrestricted across every
-- course) is unchanged.
--
-- Requires: 20260711130000_add_instructor_role.sql (committed) and
-- 20260711140000_create_lms_course_instructors.sql to have already run.

-- Widen the shared access gate: an assigned instructor can now read (and,
-- as a disclosed, deliberate side effect of reusing this single gate, post
-- in) the forum of any course they are assigned to, the same way an
-- enrolled student can for their enrolled course. This is additive only —
-- it never removes an existing access grant.
--
-- The instructor-assignment clause below also requires the caller's CURRENT
-- role (via current_user_role(), read live from profiles on every call,
-- since the function is `stable` not `immutable`) to be 'instructor'. This
-- is the Codex-confirmed Critical finding (C-01) fix: it is not enough that
-- an lms_course_instructors row exists — the assignment only grants access
-- while the assigned profile still actually holds the instructor role. If a
-- profile is later demoted/changed away from 'instructor' (with its
-- assignment row left in place), this check immediately stops granting
-- access on the next request, without needing the row itself to be cleaned
-- up. Combined with the WITH CHECK added to "Admins can manage course
-- instructor assignments" in 20260711140000_create_lms_course_instructors.sql
-- (which prevents a non-instructor row from being created in the first
-- place), this closes C-01 at both write time and read time.
create or replace function public.can_access_course_forum(target_course_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select
    public.current_user_role()::text in ('admin', 'super_admin')
    or exists (
      select 1
      from public.lms_courses course
      join public.enrollments enrollment on enrollment.programme_id = course.programme_id
      where course.id = target_course_id
        and course.is_published = true
        and enrollment.applicant_id = auth.uid()
        and enrollment.status = 'active'
        and enrollment.lms_access_granted = true
    )
    or (
      public.current_user_role()::text = 'instructor'
      and exists (
        select 1
        from public.lms_course_instructors assignment
        where assignment.course_id = target_course_id
          and assignment.instructor_id = auth.uid()
      )
    )
$$;

-- Course-scoped moderator check: true for global moderators (admin/
-- super_admin, matches is_forum_moderator()) OR an instructor — currently
-- holding the 'instructor' role, per the same live-role reasoning as
-- can_access_course_forum() above — assigned to this specific course. Used
-- only by the two new moderation policies below — global moderator policies
-- continue to use is_forum_moderator() directly and are unaffected by this
-- function.
create or replace function public.is_forum_moderator_for_course(target_course_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select
    public.is_forum_moderator()
    or (
      public.current_user_role()::text = 'instructor'
      and exists (
        select 1
        from public.lms_course_instructors assignment
        where assignment.course_id = target_course_id
          and assignment.instructor_id = auth.uid()
      )
    )
$$;

-- Categories are not course-scoped, so the existing enrolment-based read
-- policy is extended with a direct "has any course assignment at all" check
-- (an instructor with at least one assignment can see the fixed category
-- list; can_access_course_forum() above already governs which courses'
-- topics they can actually see within those categories).
drop policy if exists "Forum users can read active categories" on public.forum_categories;

create policy "Forum users can read active categories"
on public.forum_categories for select to authenticated
using (
  is_active = true
  and (
    public.is_forum_moderator()
    or exists (
      select 1 from public.enrollments enrollment
      where enrollment.applicant_id = auth.uid()
        and enrollment.status = 'active'
        and enrollment.lms_access_granted = true
    )
    or exists (
      select 1 from public.lms_course_instructors assignment
      where assignment.instructor_id = auth.uid()
    )
  )
);

-- Instructor moderation on topics: scoped strictly to the instructor's
-- assigned course(s). Separate from the existing global
-- "Forum moderators can update topics" policy (admin/super_admin,
-- unrestricted) — an instructor's UPDATE on a topic outside their
-- assignment matches neither policy and is rejected by RLS.
--
-- `drop policy if exists` first (Codex finding M-02): makes this statement
-- safe to re-run against a database where this migration already succeeded,
-- consistent with the `create or replace function` statements above and the
-- categories policy's own drop-then-create pattern earlier in this file.
drop policy if exists "Instructors can moderate assigned course topics" on public.forum_topics;

create policy "Instructors can moderate assigned course topics"
on public.forum_topics for update to authenticated
using (public.is_forum_moderator_for_course(course_id))
with check (public.is_forum_moderator_for_course(course_id));

-- Instructor moderation on replies: same scoping, resolved via the parent
-- topic's course_id (forum_replies has no course_id column of its own).
drop policy if exists "Instructors can moderate assigned course replies" on public.forum_replies;

create policy "Instructors can moderate assigned course replies"
on public.forum_replies for update to authenticated
using (
  exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id
      and public.is_forum_moderator_for_course(topic.course_id)
  )
)
with check (
  exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id
      and public.is_forum_moderator_for_course(topic.course_id)
  )
);

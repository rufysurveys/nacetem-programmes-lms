-- Manual RLS verification for instructor-scoped forum moderation.
--
-- Companion to forum_rls_manual_checks.sql — run that file's scenarios too
-- after applying 20260711150000_add_instructor_forum_moderation.sql, since
-- that migration replaces can_access_course_forum() with `create or replace
-- function`, which touches every existing forum policy's access gate, not
-- just the new instructor policies. Re-verifying the old scenarios is the
-- regression check for that replacement.
--
-- Run only against a NON-PRODUCTION Supabase project. Never against
-- production data. Uses the same `set local role authenticated; set local
-- request.jwt.claims = '...'` impersonation technique as the companion file.
--
-- IMPORTANT — run each numbered block as its OWN separate SQL Editor "Run"
-- action, not pasted together as one script. See forum_rls_manual_checks.sql's
-- header for why: an expected RLS failure inside a transaction aborts that
-- transaction until its ROLLBACK, which can prevent later pasted blocks from
-- executing as intended.
--
-- Additional prerequisites beyond forum_rls_manual_checks.sql's list:
--   8. instructor_a: profiles.role = 'instructor', with a
--      lms_course_instructors row for course_x (assigned). No enrollment row
--      (instructors are not students).
--   9. instructor_b: profiles.role = 'instructor', with NO
--      lms_course_instructors row for course_x (not assigned to it — may be
--      assigned to course_y instead, or to nothing).
--  10. A published topic and reply already existing in course_x's forum,
--      created by student_a (or any other user), for instructor_a to
--      moderate in scenario 1 below.
--  11. student_a (from the companion file's prerequisites) is also used in
--      scenario 8 below as the "profile with an assignment row but the
--      wrong role" test subject.

-- =========================================================================
-- 1. Assigned instructor can read and moderate course_x's forum.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';

-- Expect: non-zero rows — forum read access via course assignment, not enrolment
select count(*) as should_be_nonzero
from public.forum_topics where course_id = '<course_x_id>';

-- Expect: succeeds — pin a topic
update public.forum_topics set is_pinned = true where id = '<course_x_topic_id>';

-- Expect: succeeds — lock a topic
update public.forum_topics set status = 'locked' where id = '<course_x_topic_id>';

-- Expect: succeeds — remove a reply
update public.forum_replies set status = 'removed' where id = '<course_x_reply_id>';

-- Expect: succeeds — restore the reply
update public.forum_replies set status = 'published' where id = '<course_x_reply_id>';
rollback;

-- =========================================================================
-- 2. Instructor NOT assigned to course_x cannot read or moderate it.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_b_id>","role":"authenticated"}';

-- Expect: 0 rows
select count(*) as should_be_zero
from public.forum_topics where course_id = '<course_x_id>';

-- Expect: 0 rows affected (RLS blocks the WITH CHECK — instructor_b matches
-- neither the global moderator policy nor the assigned-instructor policy)
update public.forum_topics set is_pinned = true where id = '<course_x_topic_id>';
rollback;

-- =========================================================================
-- 3. Instructor cannot self-assign to a course (prevents privilege
--    self-escalation via lms_course_instructors).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_b_id>","role":"authenticated"}';

-- Expect: insert fails (RLS violation — only admin/super_admin can write
-- lms_course_instructors)
insert into public.lms_course_instructors (course_id, instructor_id)
values ('<course_x_id>', '<instructor_b_id>');
rollback;

-- =========================================================================
-- 4. Only admin/super_admin can assign an instructor to a course.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';

-- Expect: succeeds
insert into public.lms_course_instructors (course_id, instructor_id)
values ('<course_x_id>', '<instructor_b_id>')
returning course_id, instructor_id;
rollback;

-- =========================================================================
-- 5. Instructor can read their own assignment rows (used by the instructor
--    course list page) but not another instructor's assignments.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';

-- Expect: only rows where instructor_id = instructor_a_id
select course_id, instructor_id from public.lms_course_instructors;
rollback;

-- =========================================================================
-- 6. Global moderator (admin/super_admin) authority is unrestricted
--    regardless of any lms_course_instructors assignment — confirms the new
--    instructor-scoped policies did not narrow existing admin authority.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';

-- Expect: succeeds, for any course_id, with or without an assignment row
update public.forum_topics set is_pinned = true where course_id = '<course_x_id>';
update public.forum_topics set is_pinned = true where course_id = '<course_y_id>';
rollback;

-- =========================================================================
-- 7. Student cannot moderate, even in an enrolled course, after the
--    instructor policies were added (confirms no widening of student
--    authority as a side effect).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Expect: 0 rows affected
update public.forum_topics set is_pinned = true where course_id = '<course_x_id>';
rollback;

-- =========================================================================
-- 8. Codex finding C-01 regression test: a profile that is NOT an instructor
--    but somehow has an lms_course_instructors row must not gain forum
--    access or moderation. The normal admin write path (§4 above) now
--    rejects creating such a row via its WITH CHECK, so this block first
--    creates the bad row directly as the Postgres superuser (bypassing RLS,
--    the same way the SQL Editor connects) to simulate stale data or a row
--    created before this fix existed — then confirms the live-role check in
--    can_access_course_forum()/is_forum_moderator_for_course() still blocks
--    student_a from using it.
-- =========================================================================
begin;
-- No `set local role authenticated` here — this insert intentionally runs
-- as the superuser/table-owner role to bypass RLS, simulating a
-- pre-existing bad row rather than testing the write path itself.
insert into public.lms_course_instructors (course_id, instructor_id)
values ('<course_x_id>', '<student_a_id>')
on conflict (course_id, instructor_id) do nothing;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Expect: 0 rows affected — student_a's role is 'student', not 'instructor',
-- so is_forum_moderator_for_course() returns false despite the row existing
update public.forum_topics set is_pinned = true where id = '<course_x_topic_id>';
rollback;

-- =========================================================================
-- 9. Moderation is not a content-editing power (Codex finding H-01), tested
--    for an assigned instructor specifically (the global-moderator case is
--    covered in forum_rls_manual_checks.sql scenario 9). Requires an
--    existing open topic in course_x authored by someone other than
--    instructor_a (e.g. student_a).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';

-- Expect: succeeds — status is an approved moderation field
update public.forum_topics set status = 'locked' where id = '<course_x_topic_id>';

-- Expect: does not error, but title/body/category_id are unchanged
-- afterwards (protect_forum_relationships() discards content changes from
-- a non-author, including an authorized course-scoped moderator)
update public.forum_topics
set title = 'Rewritten by instructor', body = 'Rewritten by instructor', category_id = '<a_different_active_category_id>'
where id = '<course_x_topic_id>';

select title, body, category_id from public.forum_topics where id = '<course_x_topic_id>';
-- Expect: original values, not "Rewritten by instructor"
rollback;

-- =========================================================================
-- 10. created_at is immutable for an assigned instructor too (Codex
--    final-verification finding H-01): moderating a topic must not let the
--    instructor change its creation timestamp.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';

-- Expect: succeeds (status is an approved moderation field) — watch
-- created_at, not whether this statement errors.
update public.forum_topics set created_at = now(), status = 'locked' where id = '<course_x_topic_id>';

select created_at from public.forum_topics where id = '<course_x_topic_id>';
-- Expect: created_at is UNCHANGED from its original value.
rollback;

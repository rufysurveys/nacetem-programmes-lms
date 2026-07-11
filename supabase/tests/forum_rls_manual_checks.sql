-- Manual RLS verification for the course forum feature (student/admin scope).
--
-- There is no pgTAP or JS test runner wired into this project, so this is a
-- documented, runnable SQL script rather than an automated test. Run it
-- against a NON-PRODUCTION Supabase project (e.g. `supabase start` locally,
-- or a disposable staging project) using the SQL editor or `psql`, never
-- against production data.
--
-- How it works: Supabase's `auth.uid()` reads the `sub` claim from
-- `request.jwt.claims`, which we can set directly in a plain Postgres
-- session with `set local role authenticated; set local request.jwt.claims
-- = '...'`. This lets us exercise RLS exactly as PostgREST/supabase-js
-- would, without needing a running API.
--
-- Prerequisites (create these once in your test project, then fill in the
-- UUIDs below):
--   1. Two published lms_courses rows on two DIFFERENT programmes: course_x, course_y.
--   2. student_a: an active, lms_access_granted enrollment for course_x's programme.
--   3. student_b: an active, lms_access_granted enrollment for course_x's programme
--      (a second student in the SAME course, to test cross-author isolation).
--   4. student_c: an active, lms_access_granted enrollment for course_y's programme
--      only (must NOT be enrolled in course_x's programme) — the cross-course check.
--   5. student_d: a SUSPENDED or COMPLETED enrollment for course_x's programme —
--      the inactive-enrollment check.
--   6. admin_e: profiles.role = 'admin' (no enrollment needed).
--   7. applicant_f: profiles.role = 'applicant' (no enrollment at all).
--   8. An existing open topic in course_x authored by student_a, created
--      more than 30 minutes ago, with no published replies yet — used as
--      <old_topic_with_no_replies_id> in scenario 10's author case.
--
-- Replace every <...> placeholder below with real UUIDs from your test
-- project before running. Each block is independent; run them in a fresh
-- transaction (`begin; ... rollback;`) if you want to test destructive
-- actions (insert/update) without leaving test data behind.
--
-- IMPORTANT — run each numbered block as its OWN separate SQL Editor "Run"
-- action, not pasted together as one script. Several blocks (1, 2, 3)
-- contain a statement that is deliberately expected to fail (an RLS
-- violation). Once a statement inside a transaction errors, Postgres marks
-- that transaction as aborted and rejects every further command until a
-- ROLLBACK is issued — if multiple blocks are pasted and run together, an
-- expected failure in an early block can prevent later blocks (including
-- their own `begin`/`rollback`) from executing as intended, and a client
-- that stops on the first error may never reach them at all. Running one
-- block per "Run" avoids this entirely and makes each scenario's pass/fail
-- result unambiguous.

-- =========================================================================
-- 1. Cross-course isolation: student_a (enrolled in course_x) must not see or
--    post in course_y's forum.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Expect: 0 rows (course_y topics must not be visible to student_a)
select count(*) as should_be_zero
from public.forum_topics
where course_id = '<course_y_id>';

-- Expect: insert fails (RLS violation)
insert into public.forum_topics (course_id, category_id, title, body)
values ('<course_y_id>', '<any_active_category_id>', 'Should be blocked', 'Should be blocked');
rollback;

-- =========================================================================
-- 2. Inactive enrolment: student_d (suspended/completed enrolment for course_x)
--    must not see or post in course_x's forum.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_d_id>","role":"authenticated"}';

-- Expect: 0 rows
select count(*) as should_be_zero
from public.forum_topics
where course_id = '<course_x_id>';

-- Expect: insert fails
insert into public.forum_topics (course_id, category_id, title, body)
values ('<course_x_id>', '<any_active_category_id>', 'Should be blocked', 'Should be blocked');
rollback;

-- =========================================================================
-- 3. Applicant and unauthenticated access: applicant_f gets no forum access;
--    an anonymous session (no claims at all) gets none either.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<applicant_f_id>","role":"authenticated"}';
-- Expect: 0 rows
select count(*) as should_be_zero from public.forum_topics where course_id = '<course_x_id>';
rollback;

begin;
set local role anon;
-- Expect: 0 rows (or a permission error, depending on grants — either is acceptable)
select count(*) as should_be_zero from public.forum_topics where course_id = '<course_x_id>';
rollback;

-- =========================================================================
-- 4. Happy path + ownership tampering: student_a can post in course_x; cannot
--    reassign authorship or move a topic to a different course via update.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Expect: succeeds, returns the new row with author_id = student_a
insert into public.forum_topics (course_id, category_id, title, body)
values ('<course_x_id>', '<any_active_category_id>', 'Test topic', 'Test body')
returning id, author_id, course_id, status;

-- Substitute the returned id below as <new_topic_id>.

-- Expect: succeeds (editing own open topic with no replies yet, within window)
update public.forum_topics
set title = 'Edited title'
where id = '<new_topic_id>';

-- Expect: the row's author_id/course_id are UNCHANGED afterwards (trigger silently
-- restores them) even though the update itself does not error.
update public.forum_topics
set author_id = '<student_b_id>', course_id = '<course_y_id>'
where id = '<new_topic_id>';

select author_id, course_id from public.forum_topics where id = '<new_topic_id>';
-- Expect: author_id = <student_a_id>, course_id = <course_x_id> (unchanged)
rollback;

-- =========================================================================
-- 5. Removed content is hidden from non-moderators. Requires an existing
--    topic id that is not removed.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: a normal, non-empty result for an open topic you know exists
select id, status from public.forum_topics where id = '<existing_open_topic_id>';
rollback;

-- As admin_e, remove that topic:
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
update public.forum_topics set status = 'removed' where id = '<existing_open_topic_id>';
-- Expect: admin can still see it after removal
select id, status from public.forum_topics where id = '<existing_open_topic_id>';
rollback; -- roll back so we don't actually leave it removed in your test data

-- Now as student_a again (imagine the removal above had been committed instead of
-- rolled back): re-run the same select as student_a and confirm it returns 0 rows.
-- This is the direct regression test for "removed topics were still fully
-- readable" — it must now return nothing for a non-moderator.

-- =========================================================================
-- 6. Moderation is admin-only for a course a student is not an instructor
--    of: student_a cannot lock/archive/remove/pin anything, including their
--    own topic.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: 0 rows affected (RLS blocks the WITH CHECK — status must stay
-- 'open'/'removed' via the author policy, and 'locked' satisfies neither policy)
update public.forum_topics
set status = 'locked'
where author_id = '<student_a_id>' and course_id = '<course_x_id>';
rollback;

-- =========================================================================
-- 7. Edit/delete window: after 30 minutes, or once someone else has replied,
--    the author can no longer edit or self-delete. This is time-dependent and
--    hard to script generically — verify manually by:
--   a) creating a topic, confirming edit/delete succeeds immediately;
--   b) having a second account (student_b) reply to it;
--   c) confirming student_a's edit/delete attempt now fails.
-- =========================================================================

-- =========================================================================
-- 8. Self-delete does not equal moderation: student_a can set their own topic
--    to 'removed' (within the window), but cannot set it to 'locked' or
--    'archived', and cannot do this to student_b's topic.
-- =========================================================================

-- =========================================================================
-- 9. Moderation is not a content-editing power (Codex finding H-01): an
--    admin can change a topic's status/is_pinned, but cannot use the
--    moderator policy to rewrite another author's title, body, or category.
--    Requires an existing open topic authored by student_a (not admin_e).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';

-- Expect: succeeds — status is an approved moderation field
update public.forum_topics set status = 'locked' where id = '<existing_open_topic_id>';

-- Expect: the statement does not error, but the row's title/body/category_id
-- are UNCHANGED afterwards — protect_forum_relationships() silently
-- discards content changes made by a non-author, even though the caller is
-- an authorized moderator for status changes.
update public.forum_topics
set title = 'Rewritten by moderator', body = 'Rewritten by moderator', category_id = '<a_different_active_category_id>'
where id = '<existing_open_topic_id>';

select title, body, category_id from public.forum_topics where id = '<existing_open_topic_id>';
-- Expect: title/body/category_id equal their original values, not the
-- "Rewritten by moderator" values just submitted.
rollback;

-- =========================================================================
-- 10. created_at is immutable (Codex final-verification finding H-01):
--    an author cannot extend their own 30-minute edit window by bumping
--    created_at forward, and an admin cannot alter it either. Requires a
--    topic authored by student_a, created more than 30 minutes ago (so the
--    "within window" branch of the author policy is false and only the
--    "no replies yet" branch — or moderator access — would otherwise let an
--    update through).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Expect: succeeds (topic has no replies yet, so the author policy's
-- "no replies yet" branch still allows an update) — but watch what happens
-- to created_at, not whether this statement errors.
update public.forum_topics
set title = 'Still mine to edit', created_at = now()
where id = '<old_topic_with_no_replies_id>' and author_id = '<student_a_id>';

select created_at from public.forum_topics where id = '<old_topic_with_no_replies_id>';
-- Expect: created_at is UNCHANGED from its original (old) value, not the
-- `now()` just submitted — protect_forum_relationships() discards it
-- unconditionally, for every caller, not only non-authors.
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';

-- Expect: succeeds (admin is an unrestricted moderator) — again, watch
-- created_at, not whether the statement errors.
update public.forum_topics set created_at = now() where id = '<existing_open_topic_id>';

select created_at from public.forum_topics where id = '<existing_open_topic_id>';
-- Expect: created_at is UNCHANGED — moderators cannot alter it either.
rollback;

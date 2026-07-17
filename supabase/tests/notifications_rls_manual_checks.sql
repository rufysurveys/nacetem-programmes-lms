-- Manual RLS verification for the notifications feature.
--
-- Same technique as supabase/tests/forum_rls_manual_checks.sql: impersonate
-- a user with `set local role authenticated; set local request.jwt.claims
-- = '...'` in a plain Postgres session (SQL Editor or psql). Run against a
-- NON-PRODUCTION Supabase project only.
--
-- IMPORTANT — run each numbered block as its OWN separate SQL Editor "Run"
-- action. An expected RLS failure inside a transaction aborts that
-- transaction until its ROLLBACK; pasting multiple blocks together can
-- prevent later blocks from executing as intended.
--
-- Prerequisites (fill in real UUIDs from your test project):
--   1. student_a, student_b: two distinct profiles with role = 'student'.
--   2. admin_e: profiles.role = 'admin' (or 'super_admin').
--   3. A forum topic authored by student_a, and a course student_b is
--      enrolled+active in, matching whatever forum test data you already
--      have from forum_rls_manual_checks.sql (this file reuses that setup
--      to exercise the forum_reply notification producer).

-- =========================================================================
-- 1. A user can read only their own notifications, never another user's,
--    even via a superuser-inserted row (bypassing RLS to simulate existing
--    data rather than testing the write path, which has no client policy
--    anyway -- see the migration's own note on why there is no INSERT
--    policy).
-- =========================================================================
begin;
insert into public.notifications (recipient_id, type, severity, title, body)
values ('<student_a_id>', 'announcement', 'general', 'Test for student_a', 'Body')
returning id;
-- Substitute the returned id as <notification_id> below.

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_b_id>","role":"authenticated"}';
-- Expect: 0 rows -- student_b must not see student_a's notification
select count(*) as should_be_zero from public.notifications where id = '<notification_id>';
rollback;

-- =========================================================================
-- 2. The owning user can read their own notification.
-- =========================================================================
begin;
insert into public.notifications (recipient_id, type, severity, title, body)
values ('<student_a_id>', 'announcement', 'general', 'Test for student_a', 'Body')
returning id;
-- Substitute the returned id as <notification_id> below.

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: 1 row
select count(*) as should_be_one from public.notifications where id = '<notification_id>';
rollback;

-- =========================================================================
-- 3. A user can mark their own notification read, but only is_read/read_at
--    actually change -- tampering with other columns is silently discarded.
-- =========================================================================
begin;
insert into public.notifications (recipient_id, type, severity, title, body)
values ('<student_a_id>', 'announcement', 'general', 'Original title', 'Original body')
returning id;
-- Substitute the returned id as <notification_id> below.

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

update public.notifications
set is_read = true, title = 'Tampered title', recipient_id = '<student_b_id>'
where id = '<notification_id>';

select is_read, title, recipient_id from public.notifications where id = '<notification_id>';
-- Expect: is_read = true (the legitimate change), but title/recipient_id
-- are UNCHANGED from their original values -- protect_notification_fields()
-- silently restores every column except is_read/read_at.
rollback;

-- =========================================================================
-- 4. A user cannot mark another user's notification read.
-- =========================================================================
begin;
insert into public.notifications (recipient_id, type, severity, title, body)
values ('<student_a_id>', 'announcement', 'general', 'Test for student_a', 'Body')
returning id;
-- Substitute the returned id as <notification_id> below.

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_b_id>","role":"authenticated"}';
-- Expect: 0 rows affected (RLS blocks it -- student_b does not own this row)
update public.notifications set is_read = true where id = '<notification_id>';
rollback;

-- =========================================================================
-- 5. A plain authenticated user cannot insert a notification for anyone,
--    including themselves -- every row must come from a trusted server-side
--    path (trigger or the create_admin_announcement() RPC).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: insert fails (RLS violation -- no INSERT policy exists at all)
insert into public.notifications (recipient_id, type, severity, title, body)
values ('<student_a_id>', 'announcement', 'general', 'Self-sent', 'Should be blocked');
rollback;

-- =========================================================================
-- 6. forum_reply producer: replying to someone else's topic notifies its
--    author, but only if their notification_preference is 'all'. Requires
--    an existing topic authored by student_a with notification_preference
--    currently set to 'all' (check/update via the Profile settings page or
--    a superuser UPDATE first, then roll it back to whatever it was).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_b_id>","role":"authenticated"}';

insert into public.forum_replies (topic_id, body)
values ('<student_a_topic_id>', 'Test reply for notification producer test');

reset role;
-- Expect: 1 row, type = 'forum_reply', recipient_id = student_a's id
select recipient_id, type, title from public.notifications
where type = 'forum_reply' and body like '%Test reply for notification producer test%';
rollback;

-- =========================================================================
-- 7. forum_reply producer does NOT fire when notification_preference is
--    'important' or 'none' (only 'all' includes replies, per the migration).
--    Same setup as #6 but with student_a's preference set to 'important' or
--    'none' first.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_b_id>","role":"authenticated"}';

insert into public.forum_replies (topic_id, body)
values ('<student_a_topic_id>', 'Test reply that should NOT notify');

reset role;
-- Expect: 0 rows
select count(*) as should_be_zero from public.notifications
where type = 'forum_reply' and body like '%Test reply that should NOT notify%';
rollback;

-- =========================================================================
-- 8. create_admin_announcement() rejects a non-admin caller.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: raises an exception ("Only admin or super_admin may send announcements.")
select public.create_admin_announcement('Test', 'Body', 'general', null, null);
rollback;

-- =========================================================================
-- 9. create_admin_announcement() succeeds for admin_e and only reaches
--    profiles whose notification_preference allows it.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
-- Expect: succeeds, returns a count >= 1 (however many profiles currently
-- have notification_preference in ('all','important') for an 'important'
-- severity announcement, or 'all' only for a 'general' one)
select public.create_admin_announcement('RLS test announcement', 'Body', 'important', null, null) as recipient_count;
rollback;

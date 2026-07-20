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
--   2. admin_e: profiles.role = 'admin'.
--   3. A forum topic authored by student_a, and a course student_b is
--      enrolled+active in, matching whatever forum test data you already
--      have from forum_rls_manual_checks.sql (this file reuses that setup
--      to exercise the forum_reply notification producer).
--   4. instructor_a: profiles.role = 'instructor', assigned (via
--      lms_course_instructors) to the same course as the topic above --
--      reuse the instructor set up for forum_instructor_rls_manual_checks.sql.
--   5. Two distinct published programme ids where student_a is actively
--      enrolled in one and NOT the other -- <programme_x_id> (student_a's)
--      and <programme_y_id> (a different one) below.
--   6. super_admin: a distinct profile with role = 'super_admin'.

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
-- 18. Announcement history is RPC-only, and non-admin or missing-profile
--     callers cannot read it through either the table or the RPC.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Expect: permission denied (table privileges are revoked and no direct RLS
-- policy exists).
select count(*) as should_be_zero from public.admin_announcements;
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: raises "Only admin or super_admin may view announcement history."
select * from public.get_admin_announcement_history(0, 20);
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"00000000-0000-0000-0000-000000000001","role":"authenticated"}';
-- Expect: same rejection. This specifically verifies a NULL role cannot pass
-- a SQL `not in (...)` check through three-valued logic.
select * from public.get_admin_announcement_history(0, 20);
rollback;

-- =========================================================================
-- 19. A non-admin cannot retract an announcement.
-- =========================================================================
begin;
insert into public.admin_announcements (
  actor_id, actor_name, severity, title, body, audience_kind
)
values (
  '<admin_e_id>', 'Admin E', 'general', 'Non-admin retraction test', 'Body', 'everyone'
)
returning id;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: raises "Only admin or super_admin may retract announcements."
select public.retract_admin_announcement('<announcement_id>', 'Should be denied');
rollback;

-- =========================================================================
-- 20. An admin can retract their own announcement. Recipient copies are
--     removed, but the canonical history row and reason remain.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';

select public.create_admin_announcement(
  'Owned retraction test',
  'This recipient copy should be retracted.',
  'important',
  null,
  null
);

reset role;
select id from public.admin_announcements
where title = 'Owned retraction test'
order by created_at desc limit 1;
-- Substitute the returned id below.

set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
select public.retract_admin_announcement(
  '<owned_announcement_id>',
  'Superseded by corrected guidance'
) as removed_recipient_count;

reset role;
-- Expect: 0 recipient copies, but exactly 1 retained, retracted history row.
select count(*) as should_be_zero
from public.notifications where announcement_id = '<owned_announcement_id>';
select count(*) as should_be_one
from public.admin_announcements
where id = '<owned_announcement_id>'
  and retracted_at is not null
  and retracted_by = '<admin_e_id>'
  and retraction_reason = 'Superseded by corrected guidance';
rollback;

-- =========================================================================
-- 21. An ordinary admin cannot retract another administrator's or a
--     super-administrator's announcement.
-- =========================================================================
begin;
insert into public.admin_announcements (
  actor_id, actor_name, severity, title, body, audience_kind
)
values (
  '<super_admin_id>', 'Super Admin', 'important', 'Protected owner test', 'Body', 'everyone'
)
returning id;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
-- Expect: raises "Administrators may retract only announcements they created."
select public.retract_admin_announcement('<protected_announcement_id>', 'Should be denied');
rollback;

-- =========================================================================
-- 22. A super-admin may retract another admin's announcement, while the
--     canonical audit record remains.
-- =========================================================================
begin;
insert into public.admin_announcements (
  actor_id, actor_name, severity, title, body, audience_kind, recipient_count
)
values (
  '<admin_e_id>', 'Admin E', 'important', 'Super-admin retraction test', 'Body', 'everyone', 1
)
returning id;

insert into public.notifications (
  recipient_id, actor_id, type, severity, title, body, announcement_id
)
values (
  '<student_a_id>', '<admin_e_id>', 'announcement', 'important',
  'Super-admin retraction test', 'Body', '<super_retract_announcement_id>'
);

set local role authenticated;
set local request.jwt.claims = '{"sub":"<super_admin_id>","role":"authenticated"}';
select public.retract_admin_announcement(
  '<super_retract_announcement_id>',
  'Super-admin policy correction'
) as should_remove_one;

reset role;
select count(*) as should_be_zero from public.notifications
where announcement_id = '<super_retract_announcement_id>';
select count(*) as should_be_one from public.admin_announcements
where id = '<super_retract_announcement_id>'
  and retracted_by = '<super_admin_id>'
  and retraction_reason = 'Super-admin policy correction';
rollback;

-- =========================================================================
-- 23. Admin history is paginated and rejects unsafe bounds.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';

-- Expect: at most 5 rows, newest first, and every returned row carries the
-- complete total_count for page controls.
select * from public.get_admin_announcement_history(0, 5);

-- Run each invalid call separately because the expected exception aborts its
-- transaction. Expect "Invalid pagination" for each.
select * from public.get_admin_announcement_history(-1, 20);
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
select * from public.get_admin_announcement_history(0, 101);
rollback;

-- =========================================================================
-- 24. Legacy backfill never invents an audience. Any migrated legacy row is
--     explicitly labelled legacy_unknown with no role/programme claim.
-- =========================================================================
select count(*) as should_be_zero
from public.admin_announcements
where audience_kind = 'legacy_unknown'
  and (audience_role is not null or audience_programme_id is not null);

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

-- =========================================================================
-- 10. forum_topic_moderation producer: a non-author moderator changing a
--     topic's status notifies its author (Codex finding M-03 -- this
--     producer previously had no dedicated SQL scenario, only ad hoc
--     browser verification).
-- =========================================================================
begin;
update public.profiles set notification_preference = 'important' where id = '<student_a_id>';

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.forum_topics (course_id, category_id, title, body)
values ('<course_x_id>', '<any_active_category_id>', 'Notif topic moderation test', 'Test body');

set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';
update public.forum_topics set status = 'locked' where title = 'Notif topic moderation test';

reset role;
-- Expect: 1 row, recipient_id = student_a
select recipient_id, type from public.notifications
where type = 'forum_moderation' and title like '%Notif topic moderation test%';
rollback;

-- =========================================================================
-- 11. Self-moderation does not self-notify: an author changing their own
--     topic's status (e.g. self-delete) must not create a notification.
-- =========================================================================
begin;
update public.profiles set notification_preference = 'important' where id = '<student_a_id>';

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.forum_topics (course_id, category_id, title, body)
values ('<course_x_id>', '<any_active_category_id>', 'Notif self-moderation test', 'Test body');

update public.forum_topics set status = 'removed' where title = 'Notif self-moderation test';

reset role;
-- Expect: 0 rows
select count(*) as should_be_zero from public.notifications
where type = 'forum_moderation' and title like '%Notif self-moderation test%';
rollback;

-- =========================================================================
-- 12. forum_reply_moderation producer: a non-author moderator changing a
--     reply's status notifies the reply's author.
-- =========================================================================
begin;
update public.profiles set notification_preference = 'important' where id = '<student_a_id>';

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.forum_topics (course_id, category_id, title, body)
values ('<course_x_id>', '<any_active_category_id>', 'Notif reply moderation test', 'Test body');
insert into public.forum_replies (topic_id, body)
select id, 'Reply to be moderated' from public.forum_topics where title = 'Notif reply moderation test';

set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';
update public.forum_replies set status = 'removed' where body = 'Reply to be moderated';

reset role;
-- Expect: 1 row, recipient_id = student_a
select recipient_id, type from public.notifications
where type = 'forum_moderation' and title like '%Notif reply moderation test%';
rollback;

-- =========================================================================
-- 13. H-01 regression: a topic title at forum_topics' own 160-character
--     maximum must not break reply creation or the resulting notification.
--     Before the corrective migration, this insert would fail with a
--     notifications.title check-constraint violation, which aborted the
--     reply insert itself -- confirming this now succeeds is the direct
--     regression test for that bug.
-- =========================================================================
begin;
update public.profiles set notification_preference = 'all' where id = '<student_a_id>';

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Exactly 160 characters:
insert into public.forum_topics (course_id, category_id, title, body)
values (
  '<course_x_id>', '<any_active_category_id>',
  repeat('A', 160),
  'Test body'
);

set local request.jwt.claims = '{"sub":"<student_b_id>","role":"authenticated"}';
insert into public.forum_replies (topic_id, body)
select id, 'Reply to long-title topic' from public.forum_topics where title = repeat('A', 160);

reset role;
-- Expect: 1 row; title is <= 160 chars (truncated with a trailing "...")
select recipient_id, char_length(title) as title_length, title from public.notifications
where type = 'forum_reply' and body like '%Reply to long-title topic%';
rollback;

-- =========================================================================
-- 14. H-01 regression, moderation path: same boundary, via a status change
--     instead of a reply.
-- =========================================================================
begin;
update public.profiles set notification_preference = 'important' where id = '<student_a_id>';

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.forum_topics (course_id, category_id, title, body)
values ('<course_x_id>', '<any_active_category_id>', repeat('B', 160), 'Test body');

set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';
update public.forum_topics set status = 'locked' where title = repeat('B', 160);

reset role;
-- Expect: 1 row; title is <= 160 chars
select char_length(title) as title_length, title from public.notifications
where type = 'forum_moderation' and title like 'Your topic "BBB%';
rollback;

-- =========================================================================
-- 15. M-01: create_admin_announcement() rejects a role AND a programme
--     given together -- exactly one audience mode is allowed, not an
--     undocumented intersection.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
-- Expect: raises an exception ("Choose one audience: everyone, one role, or one programme...")
select public.create_admin_announcement('Test', 'Body', 'general', 'student', '<programme_x_id>');
rollback;

-- =========================================================================
-- 16. M-01: a programme-scoped announcement reaches only actively-enrolled
--     students of that programme -- not students of a different programme,
--     and not a staff profile that happens to hold an enrolment-like row.
-- =========================================================================
begin;
update public.profiles set notification_preference = 'all' where id = '<student_a_id>';
-- student_a must be actively enrolled in <programme_x_id> and NOT in
-- <programme_y_id> per this file's prerequisites.

set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
select public.create_admin_announcement('Programme-scoped test', 'Body', 'general', null, '<programme_x_id>');

reset role;
-- Expect: 1 row for student_a
select count(*) as should_be_one from public.notifications
where recipient_id = '<student_a_id>' and title = 'Programme-scoped test';

-- Expect: 0 rows -- confirms the wrong-programme case is excluded, run as
-- its own check by re-issuing the RPC scoped to programme_y and confirming
-- student_a does not appear:
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
select public.create_admin_announcement('Programme-scoped test 2', 'Body', 'general', null, '<programme_y_id>');
reset role;
select count(*) as should_be_zero from public.notifications
where recipient_id = '<student_a_id>' and title = 'Programme-scoped test 2';
rollback;

-- =========================================================================
-- 17. M-02: read-state is monotonic and server-timestamped. A recipient
--     cannot reverse a read notification back to unread, cannot set an
--     arbitrary read_at, and cannot submit an inconsistent
--     is_read/read_at combination.
-- =========================================================================
begin;
insert into public.notifications (recipient_id, type, severity, title, body)
values ('<student_a_id>', 'announcement', 'general', 'Read-state test', 'Body');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Genuine transition: unread -> read. read_at must be server-set (now()),
-- not whatever the client sends.
update public.notifications
set is_read = true, read_at = '2000-01-01'::timestamptz
where title = 'Read-state test';

select is_read, (read_at > now() - interval '1 minute') as read_at_is_recent
from public.notifications where title = 'Read-state test';
-- Expect: is_read = true, read_at_is_recent = true (NOT the year-2000 value submitted).

-- Attempted reversal: read -> unread must be silently discarded.
update public.notifications set is_read = false where title = 'Read-state test';
select is_read from public.notifications where title = 'Read-state test';
-- Expect: still true.
rollback;

begin;
insert into public.notifications (recipient_id, type, severity, title, body)
values ('<student_a_id>', 'announcement', 'general', 'Read-state test 2', 'Body');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

-- Malformed combination while still unread: is_read stays false, but
-- read_at must not be settable to a non-null value alongside it.
update public.notifications
set is_read = false, read_at = now()
where title = 'Read-state test 2';

select is_read, read_at from public.notifications where title = 'Read-state test 2';
-- Expect: is_read = false, read_at = null.
rollback;

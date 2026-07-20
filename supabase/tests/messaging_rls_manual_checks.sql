-- Manual RLS verification for the private messaging feature.
--
-- Same technique as supabase/tests/forum_rls_manual_checks.sql and
-- notifications_rls_manual_checks.sql: impersonate a user with
-- `set local role authenticated; set local request.jwt.claims = '...'` in
-- a plain Postgres session. Run against a NON-PRODUCTION Supabase project
-- only.
--
-- IMPORTANT — run each numbered block as its OWN separate SQL Editor "Run"
-- action, as one self-contained script (setup + impersonation + check +
-- rollback all together) -- splitting a block across multiple separate
-- "Run" actions produces a vacuous pass, since an uncommitted transaction
-- is silently rolled back between actions (this exact mistake was made
-- and caught during Notifications' verification).
--
-- Prerequisites (fill in real UUIDs from your test project, reusing the
-- accounts already set up for forum_rls_manual_checks.sql):
--   1. student_a: enrolled, active, in a course instructor_a is assigned to.
--   2. instructor_a: assigned (via lms_course_instructors) to student_a's course.
--   3. student_c: enrolled active in a DIFFERENT course, with no shared
--      instructor relationship to student_a or instructor_a -- the
--      "unrelated pair" negative-case subject.
--   4. admin_e: profiles.role = 'admin' (or 'super_admin').

-- =========================================================================
-- 1. can_message_user() allows a student and their course's assigned
--    instructor, in both directions.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
select public.can_message_user('<instructor_a_id>') as should_be_true;
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';
select public.can_message_user('<student_a_id>') as should_be_true;
rollback;

-- =========================================================================
-- 2. can_message_user() rejects two unrelated users (no shared course, no
--    admin on either side).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
select public.can_message_user('<student_c_id>') as should_be_false;
rollback;

-- =========================================================================
-- 3. can_message_user() allows anyone to reach admin, and admin to reach
--    anyone.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_c_id>","role":"authenticated"}';
select public.can_message_user('<admin_e_id>') as should_be_true;
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
select public.can_message_user('<student_c_id>') as should_be_true;
rollback;

-- =========================================================================
-- 4. start_conversation() rejects an ineligible target.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: raises "You are not able to message this user."
select public.start_conversation('<student_c_id>');
rollback;

-- =========================================================================
-- 5. start_conversation() succeeds for an eligible pair, and is idempotent
--    -- calling it twice between the same two people returns the SAME
--    conversation, not a duplicate.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
select public.start_conversation('<instructor_a_id>') as first_call;
select public.start_conversation('<instructor_a_id>') as second_call;
-- Expect: first_call = second_call (same conversation id both times)
rollback;

-- =========================================================================
-- 6. Conversation isolation: an unrelated third party cannot read a
--    conversation they are not a participant of, even via a
--    superuser-inserted row (bypassing RLS to simulate existing data).
-- =========================================================================
begin;
insert into public.conversations default values returning id;
-- Substitute the returned id as <conversation_id> below.
insert into public.conversation_participants (conversation_id, user_id)
values ('<conversation_id>', '<student_a_id>'), ('<conversation_id>', '<instructor_a_id>');
insert into public.messages (conversation_id, sender_id, body)
values ('<conversation_id>', '<student_a_id>', 'Isolation test message');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_c_id>","role":"authenticated"}';
-- Expect: 0 rows for all three
select
  (select count(*) from public.conversations where id = '<conversation_id>') as conv_should_be_zero,
  (select count(*) from public.conversation_participants where conversation_id = '<conversation_id>') as participants_should_be_zero,
  (select count(*) from public.messages where conversation_id = '<conversation_id>') as messages_should_be_zero;
rollback;

-- =========================================================================
-- 7. Both real participants CAN read the conversation and its messages.
-- =========================================================================
begin;
insert into public.conversations default values returning id;
-- Substitute the returned id as <conversation_id> below.
insert into public.conversation_participants (conversation_id, user_id)
values ('<conversation_id>', '<student_a_id>'), ('<conversation_id>', '<instructor_a_id>');
insert into public.messages (conversation_id, sender_id, body)
values ('<conversation_id>', '<student_a_id>', 'Both-participants test message');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';
-- Expect: 1 row
select count(*) as should_be_one from public.messages where conversation_id = '<conversation_id>';
rollback;

-- =========================================================================
-- 8. A non-participant cannot insert a message into someone else's
--    conversation.
-- =========================================================================
begin;
insert into public.conversations default values returning id;
-- Substitute the returned id as <conversation_id> below.
insert into public.conversation_participants (conversation_id, user_id)
values ('<conversation_id>', '<student_a_id>'), ('<conversation_id>', '<instructor_a_id>');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_c_id>","role":"authenticated"}';
-- Expect: insert fails (RLS violation)
insert into public.messages (conversation_id, sender_id, body)
values ('<conversation_id>', '<student_c_id>', 'Should be blocked');
rollback;

-- =========================================================================
-- 9. sender_id cannot be spoofed: a participant's insert is always
--    attributed to themselves regardless of what the client sends.
-- =========================================================================
begin;
insert into public.conversations default values returning id;
-- Substitute the returned id as <conversation_id> below.
insert into public.conversation_participants (conversation_id, user_id)
values ('<conversation_id>', '<student_a_id>'), ('<conversation_id>', '<instructor_a_id>');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.messages (conversation_id, sender_id, body)
values ('<conversation_id>', '<instructor_a_id>', 'Attempted spoof');

reset role;
-- Expect: sender_id is student_a, NOT instructor_a as the payload requested
select sender_id from public.messages where body = 'Attempted spoof';
rollback;

-- =========================================================================
-- 10. profiles read-visibility: student_a can read instructor_a's
--     full_name (the direct fix for the review's flagged gap), but cannot
--     read an unrelated student_c's full_name.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: 1 row
select count(*) as should_be_one from public.profiles where id = '<instructor_a_id>';
-- Expect: 0 rows
select count(*) as should_be_zero from public.profiles where id = '<student_c_id>';
rollback;

-- =========================================================================
-- 11. Read-state protection: a participant cannot reverse their own
--     last_read_at back to null once set, and read_at is always the
--     server's own clock, never a client-supplied value.
-- =========================================================================
begin;
insert into public.conversations default values returning id;
-- Substitute the returned id as <conversation_id> below.
insert into public.conversation_participants (conversation_id, user_id)
values ('<conversation_id>', '<student_a_id>'), ('<conversation_id>', '<instructor_a_id>');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

update public.conversation_participants
set last_read_at = '2000-01-01'::timestamptz
where conversation_id = '<conversation_id>' and user_id = '<student_a_id>';

select (last_read_at > now() - interval '1 minute') as read_at_is_recent
from public.conversation_participants
where conversation_id = '<conversation_id>' and user_id = '<student_a_id>';
-- Expect: true (NOT the year-2000 value submitted)
rollback;

-- =========================================================================
-- 12. A user cannot update another participant's read marker.
-- =========================================================================
begin;
insert into public.conversations default values returning id;
-- Substitute the returned id as <conversation_id> below.
insert into public.conversation_participants (conversation_id, user_id)
values ('<conversation_id>', '<student_a_id>'), ('<conversation_id>', '<instructor_a_id>');

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: 0 rows affected -- student_a does not own instructor_a's participant row
update public.conversation_participants
set last_read_at = now()
where conversation_id = '<conversation_id>' and user_id = '<instructor_a_id>';

select last_read_at from public.conversation_participants
where conversation_id = '<conversation_id>' and user_id = '<instructor_a_id>';
-- Expect: null (unchanged)
rollback;

-- =========================================================================
-- 13. get_messaging_contacts() returns the expected relationship-scoped
--     list -- student_a sees instructor_a (and any admin), not student_c.
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
select id, context from public.get_messaging_contacts() order by context;
-- Expect: instructor_a's row present, no row for student_c
rollback;

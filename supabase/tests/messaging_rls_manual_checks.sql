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
-- is silently rolled back between actions.
--
-- Revised for Codex's CODEX_REVIEW.md finding M-02. Every scenario that
-- needs a fresh conversation now stashes its generated id in a temporary
-- table (`on commit drop`, `grant select ... to authenticated`) so the
-- real id survives a `set local role authenticated` switch within the
-- same transaction -- a plain subquery against `conversations` under an
-- impersonated, RLS-restricted session silently returns zero rows instead
-- (this was found live: a "should be blocked" test passed for the wrong
-- reason -- the insert had nothing to reference, not because RLS stopped
-- it). Scenarios that seed a message now do so AFTER switching to the
-- legitimate sender's own identity, not as the unauthenticated setup
-- role -- otherwise the sender_id trigger (`new.sender_id := auth.uid()`)
-- forces sender_id to NULL and the seed insert itself fails.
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
create temporary table t_ctx (conversation_id uuid) on commit drop;

insert into public.conversations default values;
insert into t_ctx select id from public.conversations order by created_at desc limit 1;
insert into public.conversation_participants (conversation_id, user_id)
select conversation_id, '<student_a_id>' from t_ctx
union all
select conversation_id, '<instructor_a_id>' from t_ctx;

grant select on t_ctx to authenticated;

-- Seed one message as the legitimate participant so the sender_id trigger
-- (`new.sender_id := auth.uid()`) has a real authenticated caller instead
-- of forcing NULL into a not-null column.
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.messages (conversation_id, sender_id, body)
select conversation_id, '<student_a_id>', 'Isolation test message' from t_ctx;

-- Now impersonate the unrelated third party and confirm total isolation.
set local request.jwt.claims = '{"sub":"<student_c_id>","role":"authenticated"}';
-- Expect: 0 rows for all three
select
  (select count(*) from public.conversations where id = (select conversation_id from t_ctx)) as conv_should_be_zero,
  (select count(*) from public.conversation_participants where conversation_id = (select conversation_id from t_ctx)) as participants_should_be_zero,
  (select count(*) from public.messages where conversation_id = (select conversation_id from t_ctx)) as messages_should_be_zero;
rollback;

-- =========================================================================
-- 7. Both real participants CAN read the conversation and its messages
--    -- checked from EACH participant's own identity, not just one.
-- =========================================================================
begin;
create temporary table t_ctx (conversation_id uuid) on commit drop;

insert into public.conversations default values;
insert into t_ctx select id from public.conversations order by created_at desc limit 1;
insert into public.conversation_participants (conversation_id, user_id)
select conversation_id, '<student_a_id>' from t_ctx
union all
select conversation_id, '<instructor_a_id>' from t_ctx;

grant select on t_ctx to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.messages (conversation_id, sender_id, body)
select conversation_id, '<student_a_id>', 'Both-participants test message' from t_ctx;

-- Expect: 1 row, as student_a (the sender).
select count(*) as student_a_should_be_one
from public.messages where conversation_id = (select conversation_id from t_ctx);

-- Expect: 1 row, as instructor_a (the other participant).
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';
select count(*) as instructor_a_should_be_one
from public.messages where conversation_id = (select conversation_id from t_ctx);
rollback;

-- =========================================================================
-- 8. A non-participant cannot insert a message into someone else's
--    conversation.
-- =========================================================================
begin;
create temporary table t_ctx (conversation_id uuid) on commit drop;

insert into public.conversations default values;
insert into t_ctx select id from public.conversations order by created_at desc limit 1;
insert into public.conversation_participants (conversation_id, user_id)
select conversation_id, '<student_a_id>' from t_ctx
union all
select conversation_id, '<instructor_a_id>' from t_ctx;

grant select on t_ctx to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_c_id>","role":"authenticated"}';
-- Expect: insert fails (RLS violation)
insert into public.messages (conversation_id, sender_id, body)
select conversation_id, '<student_c_id>', 'Should be blocked' from t_ctx;
rollback;

-- =========================================================================
-- 9. sender_id cannot be spoofed: a participant's insert is always
--    attributed to themselves regardless of what the client sends.
-- =========================================================================
begin;
create temporary table t_ctx (conversation_id uuid) on commit drop;

insert into public.conversations default values;
insert into t_ctx select id from public.conversations order by created_at desc limit 1;
insert into public.conversation_participants (conversation_id, user_id)
select conversation_id, '<student_a_id>' from t_ctx
union all
select conversation_id, '<instructor_a_id>' from t_ctx;

grant select on t_ctx to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
insert into public.messages (conversation_id, sender_id, body)
select conversation_id, '<instructor_a_id>', 'Attempted spoof' from t_ctx;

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
create temporary table t_ctx (conversation_id uuid) on commit drop;

insert into public.conversations default values;
insert into t_ctx select id from public.conversations order by created_at desc limit 1;
insert into public.conversation_participants (conversation_id, user_id)
select conversation_id, '<student_a_id>' from t_ctx
union all
select conversation_id, '<instructor_a_id>' from t_ctx;

grant select on t_ctx to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';

update public.conversation_participants
set last_read_at = '2000-01-01'::timestamptz
where conversation_id = (select conversation_id from t_ctx) and user_id = '<student_a_id>';

-- Expect: true (NOT the year-2000 value submitted -- forced to now())
select (last_read_at > now() - interval '1 minute') as read_at_is_recent
from public.conversation_participants
where conversation_id = (select conversation_id from t_ctx) and user_id = '<student_a_id>';

-- Attempt to un-read by explicitly submitting NULL (Codex M-01).
update public.conversation_participants
set last_read_at = null
where conversation_id = (select conversation_id from t_ctx) and user_id = '<student_a_id>';

-- Expect: true -- the NULL attempt must be ignored, preserving the last
-- genuine read timestamp rather than reverting to unread.
select (last_read_at is not null) as still_marked_read
from public.conversation_participants
where conversation_id = (select conversation_id from t_ctx) and user_id = '<student_a_id>';
rollback;

-- =========================================================================
-- 12. A user cannot update another participant's read marker.
-- =========================================================================
begin;
create temporary table t_ctx (conversation_id uuid) on commit drop;

insert into public.conversations default values;
insert into t_ctx select id from public.conversations order by created_at desc limit 1;
insert into public.conversation_participants (conversation_id, user_id)
select conversation_id, '<student_a_id>' from t_ctx
union all
select conversation_id, '<instructor_a_id>' from t_ctx;

grant select on t_ctx to authenticated;

set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
-- Expect: 0 rows affected -- student_a does not own instructor_a's participant row
update public.conversation_participants
set last_read_at = now()
where conversation_id = (select conversation_id from t_ctx) and user_id = '<instructor_a_id>';

-- Expect: null (unchanged)
select last_read_at from public.conversation_participants
where conversation_id = (select conversation_id from t_ctx) and user_id = '<instructor_a_id>';
rollback;

-- =========================================================================
-- 13. get_messaging_contacts() returns the expected relationship-scoped
--     list from EVERY caller shape: student, instructor (Codex H-02 --
--     this exact case returned zero rows before the correction), and
--     admin (should see everyone, per can_message_user()'s own rule).
-- =========================================================================
begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<student_a_id>","role":"authenticated"}';
select id, context from public.get_messaging_contacts() order by context;
-- Expect: instructor_a's row present, an Administrator row present, no
-- row for student_c.
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<instructor_a_id>","role":"authenticated"}';
select id, context from public.get_messaging_contacts() order by context;
-- Expect (H-02 regression check): student_a's row present (context
-- "Student, <programme>"), NOT zero rows.
rollback;

begin;
set local role authenticated;
set local request.jwt.claims = '{"sub":"<admin_e_id>","role":"authenticated"}';
select count(*) as admin_should_see_everyone_else
from public.get_messaging_contacts();
-- Expect: includes student_a, instructor_a, and student_c (every other
-- profile), matching can_message_user()'s "admin may reach anyone" rule.
rollback;

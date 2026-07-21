-- Assertion-based Private Messaging RLS verification.
-- NON-PRODUCTION ONLY. Run this entire file as one SQL Editor action. It
-- automatically selects one active student/assigned-instructor pair, a
-- different student, and an admin/super_admin from staging without printing
-- their identities. Every data mutation is inside one transaction and is
-- rolled back. Any mismatch raises an exception; success ends with exactly
-- one PASS row.

begin;

create temporary table messaging_test_ids (
  student_a uuid not null,
  instructor_a uuid not null,
  student_c uuid not null,
  admin_e uuid not null
) on commit drop;

with eligible_pair as (
  select distinct
    e.applicant_id as student_a,
    ci.instructor_id as instructor_a
  from public.enrollments e
  join public.profiles student_profile
    on student_profile.id = e.applicant_id
   and student_profile.role = 'student'
  join public.lms_courses c
    on c.programme_id = e.programme_id
  join public.lms_course_instructors ci
    on ci.course_id = c.id
  join public.profiles instructor_profile
    on instructor_profile.id = ci.instructor_id
   and instructor_profile.role = 'instructor'
  where e.status = 'active'
    and e.lms_access_granted = true
  order by e.applicant_id, ci.instructor_id
  limit 1
)
insert into messaging_test_ids (student_a, instructor_a, student_c, admin_e)
select
  pair.student_a,
  pair.instructor_a,
  unrelated.id,
  administrator.id
from eligible_pair pair
cross join lateral (
  select p.id
  from public.profiles p
  where p.role = 'student'
    and p.id <> pair.student_a
  order by p.id
  limit 1
) unrelated
cross join lateral (
  select p.id
  from public.profiles p
  where p.role in ('admin', 'super_admin')
  order by p.role, p.id
  limit 1
) administrator;

grant select on messaging_test_ids to authenticated;

create temporary table messaging_test_context (
  label text primary key,
  conversation_id uuid not null
) on commit drop;

grant select on messaging_test_context to authenticated;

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
  select nspname
  into temporary_schema
  from pg_namespace
  where oid = pg_my_temp_schema();

  execute format('grant usage on schema %I to authenticated', temporary_schema);
end;
$$;
grant execute on function pg_temp.assert_true(boolean, text) to authenticated;

select pg_temp.assert_true(
  (select count(*) from messaging_test_ids) = 1,
  'staging prerequisites missing: require an active student/assigned-instructor pair, a second student, and an admin/super_admin'
);

-- 1. Student <-> assigned instructor eligibility, both directions.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  public.can_message_user((select instructor_a from messaging_test_ids)),
  'student_a must be able to message instructor_a'
);

select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select instructor_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  public.can_message_user((select student_a from messaging_test_ids)),
  'instructor_a must be able to message student_a'
);
reset role;

-- 2. Unrelated users are rejected.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  not public.can_message_user((select student_c from messaging_test_ids)),
  'student_a must not be able to message unrelated student_c'
);
reset role;

-- 3. Anyone <-> admin eligibility, both directions.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_c from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  public.can_message_user((select admin_e from messaging_test_ids)),
  'student_c must be able to message admin_e'
);

select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select admin_e from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  public.can_message_user((select student_c from messaging_test_ids)),
  'admin_e must be able to message student_c'
);
reset role;

-- 4. start_conversation rejects an ineligible target.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
do $$
begin
  begin
    perform public.start_conversation((select student_c from messaging_test_ids));
    raise exception 'ASSERTION FAILED: ineligible start_conversation unexpectedly succeeded';
  exception
    when others then
      if sqlerrm = 'ASSERTION FAILED: ineligible start_conversation unexpectedly succeeded' then
        raise;
      end if;
      if position('You are not able to message this user.' in sqlerrm) = 0 then
        raise exception 'ASSERTION FAILED: unexpected rejection: %', sqlerrm;
      end if;
  end;
end;
$$;
reset role;

-- 5. Sequential calls are idempotent.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
do $$
declare
  first_id uuid;
  second_id uuid;
begin
  first_id := public.start_conversation((select instructor_a from messaging_test_ids));
  second_id := public.start_conversation((select instructor_a from messaging_test_ids));
  perform pg_temp.assert_true(first_id = second_id, 'sequential starts returned different conversations');
end;
$$;
reset role;

-- Create one known conversation for isolation, read, spoof, and read-state checks.
with inserted as (
  insert into public.conversations default values returning id
)
insert into messaging_test_context (label, conversation_id)
select 'shared', id from inserted;

insert into public.conversation_participants (conversation_id, user_id)
select conversation_id, (select student_a from messaging_test_ids)
from messaging_test_context where label = 'shared'
union all
select conversation_id, (select instructor_a from messaging_test_ids)
from messaging_test_context where label = 'shared';

set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
insert into public.messages (conversation_id, sender_id, body)
select
  conversation_id,
  (select student_a from messaging_test_ids),
  'Assertion-suite isolation seed'
from messaging_test_context where label = 'shared';
reset role;

-- 6. Non-participant reads return zero rows.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_c from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  (select count(*) from public.conversations
   where id = (select conversation_id from messaging_test_context where label = 'shared')) = 0,
  'non-participant read a conversation'
);
select pg_temp.assert_true(
  (select count(*) from public.conversation_participants
   where conversation_id = (select conversation_id from messaging_test_context where label = 'shared')) = 0,
  'non-participant read participant rows'
);
select pg_temp.assert_true(
  (select count(*) from public.messages
   where conversation_id = (select conversation_id from messaging_test_context where label = 'shared')) = 0,
  'non-participant read messages'
);
reset role;

-- 7. Both participants can read the seeded message.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  (select count(*) from public.messages where body = 'Assertion-suite isolation seed') = 1,
  'student participant could not read the message'
);

select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select instructor_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  (select count(*) from public.messages where body = 'Assertion-suite isolation seed') = 1,
  'instructor participant could not read the message'
);
reset role;

-- 8. A non-participant cannot insert a message.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_c from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
do $$
begin
  begin
    insert into public.messages (conversation_id, sender_id, body)
    select
      conversation_id,
      (select student_c from messaging_test_ids),
      'Assertion-suite blocked message'
    from messaging_test_context where label = 'shared';
    raise exception 'ASSERTION FAILED: non-participant message insert unexpectedly succeeded';
  exception
    when others then
      if sqlerrm = 'ASSERTION FAILED: non-participant message insert unexpectedly succeeded' then
        raise;
      end if;
      if sqlstate <> '42501' then
        raise exception 'ASSERTION FAILED: expected RLS SQLSTATE 42501, got %: %', sqlstate, sqlerrm;
      end if;
  end;
end;
$$;
reset role;

-- 9. sender_id spoofing is overwritten by the trigger.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
insert into public.messages (conversation_id, sender_id, body)
select
  conversation_id,
  (select instructor_a from messaging_test_ids),
  'Assertion-suite spoof attempt'
from messaging_test_context where label = 'shared';
select pg_temp.assert_true(
  (select sender_id = (select student_a from messaging_test_ids)
   from public.messages where body = 'Assertion-suite spoof attempt'),
  'sender_id spoof was not overwritten'
);
reset role;

-- 10. Profile visibility is pairwise.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  (select count(*) from public.profiles where id = (select instructor_a from messaging_test_ids)) = 1,
  'student could not read assigned instructor profile'
);
select pg_temp.assert_true(
  (select count(*) from public.profiles where id = (select student_c from messaging_test_ids)) = 0,
  'student could read unrelated student profile'
);
reset role;

-- 11. Read timestamps are server-set and cannot be reverted to NULL.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
update public.conversation_participants
set last_read_at = '2000-01-01'::timestamptz
where conversation_id = (select conversation_id from messaging_test_context where label = 'shared')
  and user_id = (select student_a from messaging_test_ids);
select pg_temp.assert_true(
  (select last_read_at > now() - interval '1 minute'
   from public.conversation_participants
   where conversation_id = (select conversation_id from messaging_test_context where label = 'shared')
     and user_id = (select student_a from messaging_test_ids)),
  'read timestamp was not server-set'
);
update public.conversation_participants
set last_read_at = null
where conversation_id = (select conversation_id from messaging_test_context where label = 'shared')
  and user_id = (select student_a from messaging_test_ids);
select pg_temp.assert_true(
  (select last_read_at is not null
   from public.conversation_participants
   where conversation_id = (select conversation_id from messaging_test_context where label = 'shared')
     and user_id = (select student_a from messaging_test_ids)),
  'read timestamp was reverted to NULL'
);
reset role;

-- 12. A participant cannot update the other participant's read marker.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
do $$
declare
  affected integer;
begin
  update public.conversation_participants
  set last_read_at = now()
  where conversation_id = (select conversation_id from messaging_test_context where label = 'shared')
    and user_id = (select instructor_a from messaging_test_ids);
  get diagnostics affected = row_count;
  perform pg_temp.assert_true(affected = 0, 'student updated instructor read marker');
end;
$$;
reset role;

-- 13. Contact results match student, instructor, and admin relationship rules.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  exists (select 1 from public.get_messaging_contacts() where id = (select instructor_a from messaging_test_ids)),
  'student contact list omitted assigned instructor'
);
select pg_temp.assert_true(
  exists (select 1 from public.get_messaging_contacts() where id = (select admin_e from messaging_test_ids)),
  'student contact list omitted admin'
);
select pg_temp.assert_true(
  not exists (select 1 from public.get_messaging_contacts() where id = (select student_c from messaging_test_ids)),
  'student contact list included unrelated student'
);

select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select instructor_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  exists (select 1 from public.get_messaging_contacts() where id = (select student_a from messaging_test_ids)),
  'instructor contact list omitted assigned student'
);

select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select admin_e from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
select pg_temp.assert_true(
  (select count(*) from public.get_messaging_contacts()) =
  (select count(*) - 1 from public.profiles),
  'admin contact list did not include every other profile'
);
reset role;

-- 14. Authenticated clients cannot insert conversations directly.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
do $$
begin
  begin
    insert into public.conversations default values;
    raise exception 'ASSERTION FAILED: direct conversation insert unexpectedly succeeded';
  exception
    when others then
      if sqlerrm = 'ASSERTION FAILED: direct conversation insert unexpectedly succeeded' then
        raise;
      end if;
      if sqlstate <> '42501' then
        raise exception 'ASSERTION FAILED: expected conversation RLS SQLSTATE 42501, got %: %', sqlstate, sqlerrm;
      end if;
  end;
end;
$$;
reset role;

-- 15. Authenticated clients cannot insert participant rows directly.
set local role authenticated;
select set_config(
  'request.jwt.claims',
  json_build_object('sub', (select student_a from messaging_test_ids)::text, 'role', 'authenticated')::text,
  true
);
do $$
begin
  begin
    insert into public.conversation_participants (conversation_id, user_id)
    select
      conversation_id,
      (select student_c from messaging_test_ids)
    from messaging_test_context where label = 'shared';
    raise exception 'ASSERTION FAILED: direct participant insert unexpectedly succeeded';
  exception
    when others then
      if sqlerrm = 'ASSERTION FAILED: direct participant insert unexpectedly succeeded' then
        raise;
      end if;
      if sqlstate <> '42501' then
        raise exception 'ASSERTION FAILED: expected participant RLS SQLSTATE 42501, got %: %', sqlstate, sqlerrm;
      end if;
  end;
end;
$$;
reset role;

rollback;

select 'PASS — all 15 Private Messaging assertion checks passed' as result;

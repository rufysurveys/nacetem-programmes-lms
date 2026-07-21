-- Corrective migration for Private Messaging, responding to Codex's
-- CODEX_REVIEW.md (integration-docs/private-messaging/). Fixes:
--
--   H-02: get_messaging_contacts() gave instructors zero contacts (its
--   "student's own instructor" branch matched only e.applicant_id =
--   auth.uid(), which is never true for an instructor caller), and gave
--   admin/super_admin a narrower audience than can_message_user() actually
--   authorizes for them (only students+instructors, never other admins or
--   applicants). Fixed by adding a symmetric instructor-side branch and
--   making the admin branch return every other profile, matching
--   can_message_user()'s own "admin may reach anyone" rule.
--
--   M-01: protect_conversation_participant_fields() only forced
--   last_read_at to now() when the client's submitted value was non-null;
--   a client submitting NULL fell through untouched, silently reversing a
--   read conversation back to unread. Fixed by explicitly restoring the
--   old value whenever the client attempts to null it out.
--
--   M-06: start_conversation() had a check-then-insert race -- two
--   concurrent calls for the same pair could both miss the "does a
--   conversation already exist" check and each create their own
--   conversation. Fixed by serializing concurrent calls for the same pair
--   with a transaction-scoped advisory lock keyed on the sorted pair.
--
-- All three are create-or-replace on existing functions -- no schema,
-- table, or RLS policy changes, and safe to run more than once.

create or replace function public.get_messaging_contacts()
returns table (id uuid, full_name text, role public.user_role, context text)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if public.current_user_role()::text in ('admin', 'super_admin') then
    -- can_message_user() is unconditionally true for admin/super_admin in
    -- both directions, so their contact list is simply everyone else.
    return query
    select
      p.id,
      p.full_name,
      p.role,
      (case
        when p.role::text in ('admin', 'super_admin') then 'Administrator'
        when p.role::text = 'instructor' then 'Instructor'
        else 'Student'
      end)::text
    from public.profiles p
    where p.id <> auth.uid();
    return;
  end if;

  -- Everyone (student, instructor, applicant) can reach admin/super_admin.
  return query
  select p.id, p.full_name, p.role, 'Administrator'::text
  from public.profiles p
  where p.role in ('admin', 'super_admin');

  -- Student/applicant side: the assigned instructor(s) of their own
  -- active, access-granted enrollments.
  return query
  select distinct p.id, p.full_name, p.role,
    ('Instructor, ' || pr.title)::text
  from public.enrollments e
  join public.lms_courses c on c.programme_id = e.programme_id
  join public.lms_course_instructors ci on ci.course_id = c.id
  join public.profiles p on p.id = ci.instructor_id
  join public.programmes pr on pr.id = e.programme_id
  where e.applicant_id = auth.uid() and e.status = 'active' and e.lms_access_granted = true;

  -- Instructor side (H-02 fix): students actively enrolled in a course
  -- this caller is an assigned instructor of. Mirrors the branch above --
  -- can_message_user() already allows this direction symmetrically.
  return query
  select distinct p.id, p.full_name, p.role,
    ('Student, ' || pr.title)::text
  from public.lms_course_instructors ci
  join public.lms_courses c on c.id = ci.course_id
  join public.enrollments e on e.programme_id = c.programme_id
  join public.profiles p on p.id = e.applicant_id
  join public.programmes pr on pr.id = e.programme_id
  where ci.instructor_id = auth.uid() and e.status = 'active' and e.lms_access_granted = true;
end;
$$;

create or replace function public.protect_conversation_participant_fields()
returns trigger
language plpgsql
as $$
begin
  new.conversation_id := old.conversation_id;
  new.user_id := old.user_id;
  new.created_at := old.created_at;

  if new.last_read_at is null then
    -- M-01 fix: a client submitting NULL must not be able to revert an
    -- already-read conversation back to unread. Restore whatever the
    -- server previously recorded instead of accepting the client's value.
    new.last_read_at := old.last_read_at;
  else
    -- Read state is monotonic and always server-timestamped -- the
    -- client's own submitted value (whatever it was) is discarded.
    new.last_read_at := now();
  end if;

  return new;
end;
$$;

create or replace function public.start_conversation(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conversation_id uuid;
  v_lock_key bigint;
begin
  if not public.can_message_user(p_other_user_id) then
    raise exception 'You are not able to message this user.';
  end if;

  -- M-06 fix: serialize concurrent start_conversation() calls for the
  -- same pair so two simultaneous requests can't both pass the
  -- "does a conversation already exist" check and each create their own.
  -- Held only for the remainder of this transaction (pg_advisory_xact_lock),
  -- keyed on the pair sorted so either calling order hashes the same.
  v_lock_key := hashtextextended(
    least(auth.uid(), p_other_user_id)::text || ':' || greatest(auth.uid(), p_other_user_id)::text,
    0
  );
  perform pg_advisory_xact_lock(v_lock_key);

  select cp1.conversation_id into v_conversation_id
  from public.conversation_participants cp1
  join public.conversation_participants cp2
    on cp2.conversation_id = cp1.conversation_id and cp2.user_id = p_other_user_id
  where cp1.user_id = auth.uid()
  limit 1;

  if v_conversation_id is not null then
    return v_conversation_id;
  end if;

  insert into public.conversations default values returning id into v_conversation_id;
  insert into public.conversation_participants (conversation_id, user_id)
  values (v_conversation_id, auth.uid()), (v_conversation_id, p_other_user_id);

  return v_conversation_id;
end;
$$;

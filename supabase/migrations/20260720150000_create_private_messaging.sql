-- Private Messaging feature: 1:1 conversations, scoped to relationships
-- the app already recognizes (enrolled student <-> their course's
-- assigned instructor, or anyone <-> admin/super_admin). See
-- integration-docs/private-messaging/PRIVATE_MESSAGING_PLAN.md for the
-- full design rationale.

create table public.conversations (
  id uuid primary key default gen_random_uuid(),
  created_at timestamptz not null default now(),
  last_message_at timestamptz not null default now()
);

create table public.conversation_participants (
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade,
  last_read_at timestamptz,
  created_at timestamptz not null default now(),
  primary key (conversation_id, user_id)
);

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  conversation_id uuid not null references public.conversations(id) on delete cascade,
  sender_id uuid not null references public.profiles(id) on delete restrict,
  body text not null check (char_length(btrim(body)) between 1 and 4000),
  created_at timestamptz not null default now()
);

create index conversation_participants_user_idx
  on public.conversation_participants (user_id);
create index messages_conversation_created_idx
  on public.messages (conversation_id, created_at);
create index conversations_last_message_idx
  on public.conversations (last_message_at desc);

-- =========================================================================
-- Relationship rule: who may message whom, and (via the profiles policy
-- below) whose name may be seen. Deliberately pairwise (checks
-- (auth.uid(), target_id) directly), never transitive -- two students who
-- each message the same instructor gain no visibility into each other
-- through this function.
-- =========================================================================
create or replace function public.can_message_user(target_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select
    target_id is distinct from auth.uid()
    and (
      public.current_user_role()::text in ('admin', 'super_admin')
      or (select role from public.profiles where id = target_id)::text in ('admin', 'super_admin')
      or exists (
        select 1
        from public.enrollments e
        join public.lms_courses c on c.programme_id = e.programme_id
        join public.lms_course_instructors ci on ci.course_id = c.id
        where e.status = 'active' and e.lms_access_granted = true
          and (
            (e.applicant_id = auth.uid() and ci.instructor_id = target_id)
            or (e.applicant_id = target_id and ci.instructor_id = auth.uid())
          )
      )
    )
$$;

-- Additive: alongside, not replacing, "Users can read own profile" and
-- "Admins can read all profiles" from 20260628230000_create_profiles.sql.
-- Fixes the gap where a student could not see their own instructor's (or
-- vice versa) full_name for display purposes.
--
-- Two clauses, deliberately: can_message_user() covers starting a NEW
-- conversation (current eligibility), and the conversation_participants
-- clause keeps an EXISTING conversation's counterpart name visible even if
-- the underlying relationship later lapses (e.g. a student completes their
-- course) -- without this second clause, old conversation history would
-- silently show a blank name for someone you can no longer newly message
-- but already have a conversation with.
create policy "Users can read profiles of people they can message"
on public.profiles
for select
to authenticated
using (
  public.can_message_user(id)
  or exists (
    select 1
    from public.conversation_participants cp1
    join public.conversation_participants cp2
      on cp2.conversation_id = cp1.conversation_id and cp2.user_id = profiles.id
    where cp1.user_id = auth.uid()
  )
);

-- =========================================================================
-- conversations / conversation_participants / messages RLS.
-- =========================================================================
alter table public.conversations enable row level security;
alter table public.conversation_participants enable row level security;
alter table public.messages enable row level security;

create or replace function public.can_access_conversation(target_conversation_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select exists (
    select 1 from public.conversation_participants cp
    where cp.conversation_id = target_conversation_id and cp.user_id = auth.uid()
  )
$$;

create policy "Participants can read their conversations"
on public.conversations for select to authenticated
using (public.can_access_conversation(id));

create policy "Participants can read their own participant rows"
on public.conversation_participants for select to authenticated
using (public.can_access_conversation(conversation_id));

create policy "Participants can update their own read marker"
on public.conversation_participants for update to authenticated
using (user_id = auth.uid())
with check (user_id = auth.uid());

create policy "Participants can read their conversation's messages"
on public.messages for select to authenticated
using (public.can_access_conversation(conversation_id));

create policy "Participants can send messages in their conversations"
on public.messages for insert to authenticated
with check (sender_id = auth.uid() and public.can_access_conversation(conversation_id));

-- No INSERT policy on conversations/conversation_participants at all --
-- starting a conversation is a privileged, relationship-checked action
-- (must run can_message_user()) that only ever happens through
-- start_conversation() below, never a direct client insert. No
-- UPDATE/DELETE policy on messages -- editing/deleting a sent message is
-- out of v1 scope; RLS defaults to deny, so no explicit statement is
-- needed for that.

-- =========================================================================
-- Column-level lockdown: sender_id is always server-set, regardless of
-- what the client sends in the insert payload -- defense in depth on top
-- of the INSERT policy's own sender_id = auth.uid() check.
-- =========================================================================
create or replace function public.set_message_sender_id()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.sender_id := auth.uid();
  return new;
end;
$$;

create trigger messages_set_sender
before insert on public.messages
for each row execute function public.set_message_sender_id();

-- Bumps last_message_at so the conversation list can sort by recent
-- activity without a join/subquery on every list load.
create or replace function public.touch_conversation_after_message()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.conversations set last_message_at = now() where id = new.conversation_id;
  return new;
end;
$$;

create trigger messages_touch_conversation
after insert on public.messages
for each row execute function public.touch_conversation_after_message();

-- Read-state protection, built correctly from the start (applying the
-- lesson from notifications' protect_notification_fields(), which needed
-- a follow-up correction migration for exactly this kind of monotonicity):
-- last_read_at can only ever be set to the server's own clock, never a
-- client-supplied value, and every other column is immutable via this
-- policy's own UPDATE path.
create or replace function public.protect_conversation_participant_fields()
returns trigger
language plpgsql
as $$
begin
  new.conversation_id := old.conversation_id;
  new.user_id := old.user_id;
  new.created_at := old.created_at;
  if new.last_read_at is not null then
    new.last_read_at := now();
  end if;
  return new;
end;
$$;

create trigger conversation_participants_protect_fields
before update on public.conversation_participants
for each row execute function public.protect_conversation_participant_fields();

-- =========================================================================
-- start_conversation(): the only way a conversation/participant pair is
-- ever created. Idempotent (reuses an existing 1:1 conversation between
-- the same two people rather than creating a duplicate), and re-checks
-- can_message_user() itself -- a client calling this RPC directly with an
-- ineligible target is rejected server-side, not just hidden from the UI.
-- =========================================================================
create or replace function public.start_conversation(p_other_user_id uuid)
returns uuid
language plpgsql
security definer
set search_path = public
as $$
declare
  v_conversation_id uuid;
begin
  if not public.can_message_user(p_other_user_id) then
    raise exception 'You are not able to message this user.';
  end if;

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

-- =========================================================================
-- get_messaging_contacts(): server-computed "who may I start a
-- conversation with" list, used by the New Message picker. Never lets the
-- client guess/filter a broader user list itself.
-- =========================================================================
create or replace function public.get_messaging_contacts()
returns table (id uuid, full_name text, role public.user_role, context text)
language plpgsql
security definer
set search_path = public
stable
as $$
begin
  if public.current_user_role()::text not in ('admin', 'super_admin') then
    return query
    select p.id, p.full_name, p.role, 'Administrator'::text
    from public.profiles p
    where p.role in ('admin', 'super_admin');
  end if;

  return query
  select distinct p.id, p.full_name, p.role,
    ('Instructor, ' || pr.title)::text
  from public.enrollments e
  join public.lms_courses c on c.programme_id = e.programme_id
  join public.lms_course_instructors ci on ci.course_id = c.id
  join public.profiles p on p.id = ci.instructor_id
  join public.programmes pr on pr.id = e.programme_id
  where e.applicant_id = auth.uid() and e.status = 'active' and e.lms_access_granted = true;

  if public.current_user_role()::text in ('admin', 'super_admin') then
    return query
    select distinct p.id, p.full_name, p.role, 'Student'::text
    from public.enrollments e
    join public.profiles p on p.id = e.applicant_id
    where e.status = 'active' and e.lms_access_granted = true;

    return query
    select p.id, p.full_name, p.role, 'Instructor'::text
    from public.profiles p
    where p.role = 'instructor';
  end if;
end;
$$;

-- =========================================================================
-- Realtime: both tables must be explicitly added to the publication --
-- RLS alone does not put a table on the wire (the exact bug Notifications'
-- first migration had to correct after live verification; not repeating it
-- here). messages has no single "this row is for me" column the way
-- notifications.recipient_id does, so the client subscribes with no
-- column filter and relies on this publication membership plus RLS
-- together to narrow delivery to rows the subscriber can actually read.
-- =========================================================================
alter publication supabase_realtime add table public.messages;
alter publication supabase_realtime add table public.conversation_participants;

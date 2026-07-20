-- Audited administrative announcement history.
--
-- This migration deliberately keeps the canonical history row when a broadcast
-- is retracted. Recipient notification copies are removed, but who retracted
-- the broadcast, when, and why remain available to authorised reviewers.

create table public.admin_announcements (
  id uuid primary key default gen_random_uuid(),
  actor_id uuid references public.profiles(id) on delete set null,
  actor_name text not null,
  severity public.notification_severity not null,
  title text not null check (char_length(btrim(title)) between 3 and 160),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  audience_kind text not null check (
    audience_kind in ('everyone', 'role', 'programme', 'legacy_unknown')
  ),
  audience_role public.user_role,
  audience_programme_id uuid references public.programmes(id) on delete set null,
  audience_programme_title text,
  recipient_count integer not null default 0 check (recipient_count >= 0),
  created_at timestamptz not null default now(),
  retracted_at timestamptz,
  retracted_by uuid references public.profiles(id) on delete set null,
  retracted_by_name text,
  retraction_reason text check (
    retraction_reason is null
    or char_length(btrim(retraction_reason)) between 3 and 500
  ),
  check (
    (audience_kind = 'everyone' and audience_role is null and audience_programme_id is null)
    or (audience_kind = 'role' and audience_role is not null and audience_programme_id is null)
    or (
      audience_kind = 'programme'
      and audience_role is null
      and audience_programme_title is not null
    )
    or (audience_kind = 'legacy_unknown' and audience_role is null and audience_programme_id is null)
  ),
  check (
    (retracted_at is null and retracted_by is null and retracted_by_name is null and retraction_reason is null)
    or (
      retracted_at is not null
      and retracted_by_name is not null
      and retraction_reason is not null
    )
  )
);

create index admin_announcements_created_idx
  on public.admin_announcements (created_at desc, id desc);

alter table public.admin_announcements enable row level security;

-- Access is RPC-only. RLS deliberately has no direct table policies.
revoke all on public.admin_announcements from anon, authenticated;

alter table public.notifications
  add column announcement_id uuid
  references public.admin_announcements(id) on delete restrict;

create index notifications_announcement_idx
  on public.notifications (announcement_id)
  where announcement_id is not null;

-- Keep the relationship immutable when recipients mark notifications read.
create or replace function public.protect_notification_fields()
returns trigger
language plpgsql
as $$
begin
  new.recipient_id := old.recipient_id;
  new.actor_id := old.actor_id;
  new.type := old.type;
  new.severity := old.severity;
  new.title := old.title;
  new.body := old.body;
  new.link_path := old.link_path;
  new.announcement_id := old.announcement_id;
  new.created_at := old.created_at;

  if old.is_read then
    new.is_read := true;
    new.read_at := old.read_at;
  elsif new.is_read then
    new.is_read := true;
    new.read_at := now();
  else
    new.is_read := false;
    new.read_at := null;
  end if;

  return new;
end;
$$;

-- Existing recipient rows do not retain their original audience filter.
-- Preserve them honestly as legacy_unknown instead of falsely labelling them
-- as broadcasts to everyone.
insert into public.admin_announcements (
  actor_id,
  actor_name,
  severity,
  title,
  body,
  audience_kind,
  recipient_count,
  created_at
)
select
  n.actor_id,
  coalesce(nullif(btrim(p.full_name), ''), p.email, 'Former administrator'),
  n.severity,
  n.title,
  n.body,
  'legacy_unknown',
  count(*)::integer,
  n.created_at
from public.notifications n
left join public.profiles p on p.id = n.actor_id
where n.type = 'announcement'
group by n.actor_id, p.full_name, p.email, n.severity, n.title, n.body, n.created_at;

update public.notifications n
set announcement_id = a.id
from public.admin_announcements a
where n.type = 'announcement'
  and a.audience_kind = 'legacy_unknown'
  and n.actor_id is not distinct from a.actor_id
  and n.severity = a.severity
  and n.title = a.title
  and n.body = a.body
  and n.created_at = a.created_at;

create or replace function public.create_admin_announcement(
  p_title text,
  p_body text,
  p_severity public.notification_severity,
  p_audience_role public.user_role default null,
  p_audience_programme_id uuid default null
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor_name text;
  v_announcement_id uuid;
  v_audience_kind text;
  v_programme_title text;
  v_count integer;
begin
  if coalesce(public.current_user_role()::text, '') not in ('admin', 'super_admin') then
    raise exception 'Only admin or super_admin may send announcements.';
  end if;

  if p_audience_role is not null and p_audience_programme_id is not null then
    raise exception 'Choose one audience: everyone, one role, or one programme -- not a role and a programme together.';
  end if;

  select coalesce(nullif(btrim(full_name), ''), email, auth.uid()::text)
  into v_actor_name
  from public.profiles
  where id = auth.uid();

  if p_audience_role is not null then
    v_audience_kind := 'role';
  elsif p_audience_programme_id is not null then
    v_audience_kind := 'programme';
    select title into v_programme_title
    from public.programmes
    where id = p_audience_programme_id;

    if v_programme_title is null then
      raise exception 'Programme not found.';
    end if;
  else
    v_audience_kind := 'everyone';
  end if;

  insert into public.admin_announcements (
    actor_id,
    actor_name,
    severity,
    title,
    body,
    audience_kind,
    audience_role,
    audience_programme_id,
    audience_programme_title
  )
  values (
    auth.uid(),
    v_actor_name,
    p_severity,
    btrim(p_title),
    btrim(p_body),
    v_audience_kind,
    p_audience_role,
    p_audience_programme_id,
    v_programme_title
  )
  returning id into v_announcement_id;

  insert into public.notifications (
    recipient_id,
    actor_id,
    type,
    severity,
    title,
    body,
    announcement_id
  )
  select distinct
    p.id,
    auth.uid(),
    'announcement'::public.notification_type,
    p_severity,
    btrim(p_title),
    btrim(p_body),
    v_announcement_id
  from public.profiles p
  left join public.enrollments e
    on e.applicant_id = p.id and e.status = 'active' and e.lms_access_granted = true
  where (
      p.notification_preference = 'all'
      or (p.notification_preference = 'important' and p_severity = 'important')
    )
    and (
      (p_audience_role is null and p_audience_programme_id is null)
      or (p_audience_role is not null and p.role = p_audience_role)
      or (
        p_audience_programme_id is not null
        and p.role = 'student'
        and e.programme_id = p_audience_programme_id
      )
    );

  get diagnostics v_count = row_count;

  update public.admin_announcements
  set recipient_count = v_count
  where id = v_announcement_id;

  return v_count;
end;
$$;

create or replace function public.get_admin_announcement_history(
  p_page integer default 0,
  p_page_size integer default 20
)
returns table (
  id uuid,
  title text,
  body text,
  severity public.notification_severity,
  audience_kind text,
  audience_role public.user_role,
  audience_programme_id uuid,
  audience_programme_title text,
  recipient_count integer,
  actor_id uuid,
  actor_name text,
  created_at timestamptz,
  retracted_at timestamptz,
  retracted_by uuid,
  retracted_by_name text,
  retraction_reason text,
  total_count bigint
)
language plpgsql
security definer
set search_path = public
as $$
begin
  if coalesce(public.current_user_role()::text, '') not in ('admin', 'super_admin') then
    raise exception 'Only admin or super_admin may view announcement history.';
  end if;

  if p_page < 0 or p_page_size < 1 or p_page_size > 100 then
    raise exception 'Invalid pagination. Page must be non-negative and page size must be between 1 and 100.';
  end if;

  return query
  select
    a.id,
    a.title,
    a.body,
    a.severity,
    a.audience_kind,
    a.audience_role,
    a.audience_programme_id,
    a.audience_programme_title,
    a.recipient_count,
    a.actor_id,
    a.actor_name,
    a.created_at,
    a.retracted_at,
    a.retracted_by,
    a.retracted_by_name,
    a.retraction_reason,
    count(*) over() as total_count
  from public.admin_announcements a
  order by a.created_at desc, a.id desc
  offset p_page * p_page_size
  limit p_page_size;
end;
$$;

create or replace function public.retract_admin_announcement(
  p_announcement_id uuid,
  p_reason text
)
returns integer
language plpgsql
security definer
set search_path = public
as $$
declare
  v_actor_id uuid;
  v_retracted_at timestamptz;
  v_retractor_name text;
  v_role text;
  v_removed_count integer;
begin
  v_role := coalesce(public.current_user_role()::text, '');

  if v_role not in ('admin', 'super_admin') then
    raise exception 'Only admin or super_admin may retract announcements.';
  end if;

  if char_length(btrim(coalesce(p_reason, ''))) not between 3 and 500 then
    raise exception 'A retraction reason between 3 and 500 characters is required.';
  end if;

  select actor_id, retracted_at
  into v_actor_id, v_retracted_at
  from public.admin_announcements
  where id = p_announcement_id
  for update;

  if not found then
    raise exception 'Announcement not found.';
  end if;

  if v_retracted_at is not null then
    raise exception 'Announcement has already been retracted.';
  end if;

  if v_role = 'admin' and v_actor_id is distinct from auth.uid() then
    raise exception 'Administrators may retract only announcements they created.';
  end if;

  select coalesce(nullif(btrim(full_name), ''), email, auth.uid()::text)
  into v_retractor_name
  from public.profiles
  where id = auth.uid();

  delete from public.notifications
  where announcement_id = p_announcement_id;

  get diagnostics v_removed_count = row_count;

  update public.admin_announcements
  set
    retracted_at = now(),
    retracted_by = auth.uid(),
    retracted_by_name = v_retractor_name,
    retraction_reason = btrim(p_reason)
  where id = p_announcement_id;

  return v_removed_count;
end;
$$;

revoke all on function public.create_admin_announcement(
  text,
  text,
  public.notification_severity,
  public.user_role,
  uuid
) from public;
revoke all on function public.get_admin_announcement_history(integer, integer) from public;
revoke all on function public.retract_admin_announcement(uuid, text) from public;

grant execute on function public.create_admin_announcement(
  text,
  text,
  public.notification_severity,
  public.user_role,
  uuid
) to authenticated;
grant execute on function public.get_admin_announcement_history(integer, integer) to authenticated;
grant execute on function public.retract_admin_announcement(uuid, text) to authenticated;

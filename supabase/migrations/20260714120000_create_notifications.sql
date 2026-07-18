-- Notifications feature: recipient-scoped inbox, fed by trusted server-side
-- event producers only (never a client-side insert). See
-- integration-docs/notifications/NOTIFICATIONS_REVIEW.md and
-- INTEGRATION_LOG.md's "Feature 2: Notifications" entry for the full design
-- rationale, including why there is deliberately no INSERT policy below.

create type public.notification_type as enum ('forum_reply', 'forum_moderation', 'announcement');
create type public.notification_severity as enum ('important', 'general');

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  recipient_id uuid not null references public.profiles(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  type public.notification_type not null,
  severity public.notification_severity not null,
  title text not null check (char_length(btrim(title)) between 3 and 160),
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  link_path text,
  is_read boolean not null default false,
  read_at timestamptz,
  created_at timestamptz not null default now()
);

create index notifications_recipient_created_idx
  on public.notifications (recipient_id, created_at desc);
create index notifications_recipient_unread_idx
  on public.notifications (recipient_id) where is_read = false;

alter table public.notifications enable row level security;

create policy "Users can read own notifications"
on public.notifications for select to authenticated
using (recipient_id = auth.uid());

create policy "Users can mark own notifications read"
on public.notifications for update to authenticated
using (recipient_id = auth.uid())
with check (recipient_id = auth.uid());

-- Deliberately no INSERT policy for the authenticated role. Every row is
-- created by a security definer trigger function or the security definer
-- create_admin_announcement() RPC below, both of which bypass RLS by
-- design -- the same way set_forum_author_id() does for the Forum feature.
-- A plain authenticated user has no path to insert a row for themselves or
-- anyone else, which is what makes recipient_id trustworthy everywhere else
-- in this migration.

-- Column-level lockdown: an authenticated user's own UPDATE (permitted by
-- the policy above so they can mark a notification read) may only ever
-- actually change is_read/read_at, regardless of what the client sends.
-- Mirrors protect_forum_relationships()'s role in the Forum feature.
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
  new.created_at := old.created_at;
  return new;
end;
$$;

create trigger notifications_protect_fields
before update on public.notifications
for each row execute function public.protect_notification_fields();

-- =========================================================================
-- Event producer 1: notify a topic's author when someone else replies.
-- =========================================================================
create or replace function public.notify_forum_reply()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_topic record;
  v_pref text;
begin
  select id, author_id, course_id, title into v_topic
  from public.forum_topics where id = new.topic_id;

  if v_topic.author_id is null or v_topic.author_id = new.author_id then
    return new;
  end if;

  select notification_preference into v_pref
  from public.profiles where id = v_topic.author_id;

  if v_pref = 'all' then
    insert into public.notifications (recipient_id, actor_id, type, severity, title, body, link_path)
    values (
      v_topic.author_id,
      new.author_id,
      'forum_reply',
      'general',
      'New reply to "' || v_topic.title || '"',
      left(new.body, 200),
      '/lms/courses/' || v_topic.course_id || '/forum/topics/' || v_topic.id
    );
  end if;

  return new;
end;
$$;

create trigger forum_replies_notify_author
after insert on public.forum_replies
for each row execute function public.notify_forum_reply();

-- =========================================================================
-- Event producer 2: notify a topic/reply's author when a moderator changes
-- its status (locked/archived/removed/restored), unless the author did it
-- themselves (e.g. self-delete -- see the auth.uid() check below).
-- =========================================================================
create or replace function public.notify_forum_topic_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pref text;
begin
  if new.status is distinct from old.status and auth.uid() is distinct from new.author_id then
    select notification_preference into v_pref
    from public.profiles where id = new.author_id;

    if v_pref in ('all', 'important') then
      insert into public.notifications (recipient_id, actor_id, type, severity, title, body, link_path)
      values (
        new.author_id,
        auth.uid(),
        'forum_moderation',
        'important',
        'Your topic "' || new.title || '" was ' || new.status::text,
        'A moderator changed the status of your topic.',
        '/lms/courses/' || new.course_id || '/forum/topics/' || new.id
      );
    end if;
  end if;

  return new;
end;
$$;

create trigger forum_topics_notify_moderation
after update on public.forum_topics
for each row execute function public.notify_forum_topic_moderation();

create or replace function public.notify_forum_reply_moderation()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
declare
  v_pref text;
  v_topic record;
begin
  if new.status is distinct from old.status and auth.uid() is distinct from new.author_id then
    select id, course_id, title into v_topic
    from public.forum_topics where id = new.topic_id;

    select notification_preference into v_pref
    from public.profiles where id = new.author_id;

    if v_pref in ('all', 'important') then
      insert into public.notifications (recipient_id, actor_id, type, severity, title, body, link_path)
      values (
        new.author_id,
        auth.uid(),
        'forum_moderation',
        'important',
        'Your reply in "' || v_topic.title || '" was ' || new.status::text,
        'A moderator changed the status of your reply.',
        '/lms/courses/' || v_topic.course_id || '/forum/topics/' || v_topic.id
      );
    end if;
  end if;

  return new;
end;
$$;

create trigger forum_replies_notify_moderation
after update on public.forum_replies
for each row execute function public.notify_forum_reply_moderation();

-- =========================================================================
-- Admin broadcast announcement RPC. Audience is exactly one of: everyone
-- (both args null), one role (p_audience_role set), or actively-enrolled
-- students of one programme (p_audience_programme_id set). Role-checks the
-- caller itself rather than relying only on the route guard/RLS layer.
-- =========================================================================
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
  v_count integer;
begin
  if public.current_user_role()::text not in ('admin', 'super_admin') then
    raise exception 'Only admin or super_admin may send announcements.';
  end if;

  insert into public.notifications (recipient_id, actor_id, type, severity, title, body)
  select distinct p.id, auth.uid(), 'announcement'::public.notification_type, p_severity, p_title, p_body
  from public.profiles p
  left join public.enrollments e
    on e.applicant_id = p.id and e.status = 'active' and e.lms_access_granted = true
  where (
      p.notification_preference = 'all'
      or (p.notification_preference = 'important' and p_severity = 'important')
    )
    and (p_audience_role is null or p.role = p_audience_role)
    and (p_audience_programme_id is null or e.programme_id = p_audience_programme_id);

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- Required for the NotificationBell's postgres_changes subscription to
-- receive anything at all: a table isn't broadcast over Realtime just
-- because RLS is enabled on it -- it must be explicitly added to the
-- supabase_realtime publication. Realtime still respects RLS on top of
-- this: a client only receives change events for rows its own SELECT
-- policy would let it read, so this does not widen access.
alter publication supabase_realtime add table public.notifications;

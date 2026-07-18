-- Corrects three findings from Codex's final verification of the
-- Notifications feature (2026-07-18):
--
-- H-01 (High): notify_forum_reply(), notify_forum_topic_moderation(), and
-- notify_forum_reply_moderation() compose a notification title by
-- prepending/appending text to a Forum topic title, which can itself be up
-- to 160 characters (the max forum_topics.title allows). None of the three
-- producers bounded the composed result to notifications.title's own
-- 160-character check constraint. Because these are AFTER triggers in the
-- same transaction as the originating Forum reply insert / moderation
-- update, a constraint violation on the notification insert aborts that
-- Forum action too -- a valid, already-permitted long topic title could
-- make replying to or moderating that topic fail outright. Fixed with a
-- shared truncation helper, applied at every composition site.
--
-- M-01 (Medium): create_admin_announcement() silently accepted
-- p_audience_role and p_audience_programme_id together (an undocumented
-- intersection, not one of the three approved exclusive modes), and its
-- programme-scoped branch didn't explicitly require the recipient to hold
-- the 'student' role -- it relied only on an active enrolment existing,
-- which is a weaker guarantee. Fixed by rejecting the combined-filter case
-- outright and adding an explicit role check to the programme branch.
--
-- M-02 (Medium): protect_notification_fields() protected every column
-- except is_read/read_at, which was correct for content fields but too
-- permissive for read-state semantics -- a recipient could reverse a read
-- notification back to unread, or submit any is_read/read_at combination
-- (e.g. is_read = false with a non-null read_at). Fixed by making the
-- transition monotonic and server-timestamped: an already-read row can
-- never be un-read, and the only way read_at is ever set is the server's
-- own clock at the moment of the genuine unread -> read transition.

-- =========================================================================
-- H-01: shared title-truncation helper + all three producers corrected.
-- =========================================================================
create or replace function public.truncate_notification_title(candidate text)
returns text
language sql
immutable
as $$
  select case
    when char_length(candidate) <= 160 then candidate
    else left(candidate, 157) || '...'
  end;
$$;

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
      public.truncate_notification_title('New reply to "' || v_topic.title || '"'),
      left(new.body, 200),
      '/lms/courses/' || v_topic.course_id || '/forum/topics/' || v_topic.id
    );
  end if;

  return new;
end;
$$;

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
        public.truncate_notification_title('Your topic "' || new.title || '" was ' || new.status::text),
        'A moderator changed the status of your topic.',
        '/lms/courses/' || new.course_id || '/forum/topics/' || new.id
      );
    end if;
  end if;

  return new;
end;
$$;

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
        public.truncate_notification_title('Your reply in "' || v_topic.title || '" was ' || new.status::text),
        'A moderator changed the status of your reply.',
        '/lms/courses/' || v_topic.course_id || '/forum/topics/' || v_topic.id
      );
    end if;
  end if;

  return new;
end;
$$;

-- =========================================================================
-- M-01: exactly one of three exclusive audience modes.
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

  if p_audience_role is not null and p_audience_programme_id is not null then
    raise exception 'Choose one audience: everyone, one role, or one programme -- not a role and a programme together.';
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
    and (
      -- Mode 1: everyone (no audience filter given).
      (p_audience_role is null and p_audience_programme_id is null)
      -- Mode 2: exactly one role.
      or (p_audience_role is not null and p.role = p_audience_role)
      -- Mode 3: actively-enrolled students of exactly one programme --
      -- explicitly requires the student role, not just an enrolment row
      -- (a staff profile should never incidentally match this branch).
      or (
        p_audience_programme_id is not null
        and p.role = 'student'
        and e.programme_id = p_audience_programme_id
      )
    );

  get diagnostics v_count = row_count;
  return v_count;
end;
$$;

-- =========================================================================
-- M-02: monotonic, server-timestamped read state.
-- =========================================================================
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

  if old.is_read then
    -- Already read: fully immutable from here, regardless of what the
    -- client sends -- a recipient cannot reverse a notification back to
    -- unread or alter when it was read.
    new.is_read := true;
    new.read_at := old.read_at;
  elsif new.is_read then
    -- The one genuine transition: unread -> read. The timestamp is always
    -- the server's own clock, never a client-supplied value.
    new.is_read := true;
    new.read_at := now();
  else
    -- Staying unread: read_at must stay null, whatever the client sent.
    new.is_read := false;
    new.read_at := null;
  end if;

  return new;
end;
$$;

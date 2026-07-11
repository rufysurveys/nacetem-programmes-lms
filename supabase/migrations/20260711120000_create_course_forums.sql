-- Course discussion forum: categories, topics, replies, and per-user read markers.
-- Access is enrolment-based (student) or role-based (admin/super_admin).
-- Instructor access/moderation is added in a later migration once the
-- 'instructor' role value and the course-assignment table exist.

create type public.forum_topic_status as enum ('open', 'locked', 'archived', 'removed');
create type public.forum_reply_status as enum ('published', 'removed');

create table public.forum_categories (
  id uuid primary key default gen_random_uuid(),
  name text not null check (char_length(btrim(name)) between 2 and 60),
  slug text not null unique check (slug ~ '^[a-z0-9]+(?:-[a-z0-9]+)*$'),
  description text not null default '',
  sort_order integer not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.forum_topics (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.lms_courses(id) on delete cascade,
  category_id uuid not null references public.forum_categories(id) on delete restrict,
  author_id uuid not null references public.profiles(id) on delete restrict default auth.uid(),
  title text not null check (char_length(btrim(title)) between 3 and 160),
  body text not null check (char_length(btrim(body)) between 1 and 10000),
  status public.forum_topic_status not null default 'open',
  is_pinned boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.forum_replies (
  id uuid primary key default gen_random_uuid(),
  topic_id uuid not null references public.forum_topics(id) on delete cascade,
  author_id uuid not null references public.profiles(id) on delete restrict default auth.uid(),
  body text not null check (char_length(btrim(body)) between 1 and 10000),
  status public.forum_reply_status not null default 'published',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.forum_topic_reads (
  topic_id uuid not null references public.forum_topics(id) on delete cascade,
  user_id uuid not null references public.profiles(id) on delete cascade default auth.uid(),
  last_read_at timestamptz not null default now(),
  primary key (topic_id, user_id)
);

create index forum_topics_course_activity_idx
on public.forum_topics (course_id, is_pinned desc, updated_at desc);
create index forum_topics_category_idx on public.forum_topics (category_id);
create index forum_replies_topic_created_idx on public.forum_replies (topic_id, created_at);

-- public.set_updated_at() already exists (supabase/migrations/20260628230000_create_profiles.sql)
create trigger forum_categories_set_updated_at
before update on public.forum_categories
for each row execute function public.set_updated_at();

create trigger forum_topics_set_updated_at
before update on public.forum_topics
for each row execute function public.set_updated_at();

create trigger forum_replies_set_updated_at
before update on public.forum_replies
for each row execute function public.set_updated_at();

create or replace function public.can_access_course_forum(target_course_id uuid)
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select
    public.current_user_role()::text in ('admin', 'super_admin')
    or exists (
      select 1
      from public.lms_courses course
      join public.enrollments enrollment on enrollment.programme_id = course.programme_id
      where course.id = target_course_id
        and course.is_published = true
        and enrollment.applicant_id = auth.uid()
        and enrollment.status = 'active'
        and enrollment.lms_access_granted = true
    )
$$;

create or replace function public.is_forum_moderator()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.current_user_role()::text in ('admin', 'super_admin')
$$;

create or replace function public.set_forum_author_id()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  new.author_id := auth.uid();

  if not exists (select 1 from public.profiles profile where profile.id = auth.uid()) then
    raise exception 'A valid user profile is required to post in the forum.';
  end if;

  return new;
end;
$$;

create trigger forum_topics_set_author
before insert on public.forum_topics
for each row execute function public.set_forum_author_id();

create trigger forum_replies_set_author
before insert on public.forum_replies
for each row execute function public.set_forum_author_id();

-- Protects three things on UPDATE, regardless of which RLS policy authorized
-- the update:
--   1. Ownership/parent relationships (author_id, course_id, topic_id) can
--      never be reassigned by anyone, including moderators.
--   2. Authored content (title, body, category_id for topics; body for
--      replies) can only be changed by the row's own author. If the caller
--      is not the author (i.e. the update was authorized by a moderator
--      policy — global admin/super_admin or an assigned instructor), any
--      submitted change to those columns is silently discarded and the
--      previous value is kept.
--   3. created_at can never be changed by anyone, including the author, via
--      any UPDATE.
-- Point 2 is the Codex-confirmed High finding (H-01) fix: without it, the
-- moderator UPDATE policies (which intentionally allow changing status/
-- is_pinned) also had no column-level restriction, so a moderator calling
-- the API directly — not through the app's own narrow update payloads —
-- could have rewritten another author's topic title/body or moved it to a
-- different category. The approved moderation surface is pin/status
-- changes only; rewriting authored content is not an approved moderation
-- action for either global moderators or assigned instructors.
-- Point 3 is a second Codex-confirmed High finding (H-01, final verification
-- round): the author self-edit/self-delete policies use `now() - created_at
-- < interval '30 minutes'` in their WITH CHECK clause, which is evaluated
-- against the NEW (post-update) row. Without protecting created_at, an
-- author could submit `created_at = now()` alongside a legitimate edit —
-- passing both USING (evaluated on the still-recent OLD row) and WITH CHECK
-- (evaluated on the attacker-supplied NEW row) — and each such update would
-- push their own 30-minute edit window forward indefinitely, defeating the
-- time limit entirely. Unlike point 2, this protection is unconditional
-- (not "unless the caller is the author") because created_at must never
-- change after creation for anyone, including the author — it is a
-- creation timestamp, not an authored content field.
create or replace function public.protect_forum_relationships()
returns trigger
language plpgsql
as $$
begin
  if tg_table_name = 'forum_topics' then
    new.author_id := old.author_id;
    new.course_id := old.course_id;
    new.created_at := old.created_at;
    if auth.uid() is distinct from old.author_id then
      new.title := old.title;
      new.body := old.body;
      new.category_id := old.category_id;
    end if;
  else
    new.author_id := old.author_id;
    new.topic_id := old.topic_id;
    new.created_at := old.created_at;
    if auth.uid() is distinct from old.author_id then
      new.body := old.body;
    end if;
  end if;
  return new;
end;
$$;

create trigger forum_topics_protect_relationships
before update on public.forum_topics
for each row execute function public.protect_forum_relationships();

create trigger forum_replies_protect_relationships
before update on public.forum_replies
for each row execute function public.protect_forum_relationships();

create or replace function public.touch_forum_topic_after_reply()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  update public.forum_topics set updated_at = now() where id = new.topic_id;
  return new;
end;
$$;

create trigger forum_replies_touch_topic
after insert or update on public.forum_replies
for each row execute function public.touch_forum_topic_after_reply();

alter table public.forum_categories enable row level security;
alter table public.forum_topics enable row level security;
alter table public.forum_replies enable row level security;
alter table public.forum_topic_reads enable row level security;

create policy "Forum users can read active categories"
on public.forum_categories for select to authenticated
using (
  is_active = true
  and (
    public.is_forum_moderator()
    or exists (
      select 1 from public.enrollments enrollment
      where enrollment.applicant_id = auth.uid()
        and enrollment.status = 'active'
        and enrollment.lms_access_granted = true
    )
  )
);

create policy "Forum moderators can manage categories"
on public.forum_categories for all to authenticated
using (public.is_forum_moderator())
with check (public.is_forum_moderator());

create policy "Enrolled users can read course topics"
on public.forum_topics for select to authenticated
using (
  public.is_forum_moderator()
  or (status <> 'removed' and public.can_access_course_forum(course_id))
);

create policy "Enrolled users can create course topics"
on public.forum_topics for insert to authenticated
with check (
  author_id = auth.uid()
  and status = 'open'
  and is_pinned = false
  and public.can_access_course_forum(course_id)
  and exists (select 1 from public.forum_categories category where category.id = category_id and category.is_active)
);

create policy "Authors can edit or self-delete their open topics"
on public.forum_topics for update to authenticated
using (
  author_id = auth.uid()
  and status = 'open'
  and public.can_access_course_forum(course_id)
  and (
    now() - created_at < interval '30 minutes'
    or not exists (
      select 1 from public.forum_replies reply
      where reply.topic_id = forum_topics.id and reply.status = 'published'
    )
  )
)
with check (
  author_id = auth.uid()
  and status in ('open', 'removed')
  and is_pinned = false
  and public.can_access_course_forum(course_id)
  and exists (select 1 from public.forum_categories category where category.id = category_id and category.is_active)
  and (
    now() - created_at < interval '30 minutes'
    or not exists (
      select 1 from public.forum_replies reply
      where reply.topic_id = forum_topics.id and reply.status = 'published'
    )
  )
);

create policy "Forum moderators can update topics"
on public.forum_topics for update to authenticated
using (public.is_forum_moderator())
with check (public.is_forum_moderator());

create policy "Enrolled users can read course replies"
on public.forum_replies for select to authenticated
using (
  public.is_forum_moderator()
  or (
    status <> 'removed'
    and exists (
      select 1 from public.forum_topics topic
      where topic.id = topic_id
        and topic.status <> 'removed'
        and public.can_access_course_forum(topic.course_id)
    )
  )
);

create policy "Enrolled users can create replies on open topics"
on public.forum_replies for insert to authenticated
with check (
  author_id = auth.uid()
  and status = 'published'
  and exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id
      and topic.status = 'open'
      and public.can_access_course_forum(topic.course_id)
  )
);

create policy "Authors can edit or self-delete their published replies"
on public.forum_replies for update to authenticated
using (
  author_id = auth.uid()
  and status = 'published'
  and now() - created_at < interval '30 minutes'
  and exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id
      and topic.status = 'open'
      and public.can_access_course_forum(topic.course_id)
  )
)
with check (
  author_id = auth.uid()
  and status in ('published', 'removed')
  and now() - created_at < interval '30 minutes'
  and exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id
      and topic.status = 'open'
      and public.can_access_course_forum(topic.course_id)
  )
);

create policy "Forum moderators can update replies"
on public.forum_replies for update to authenticated
using (public.is_forum_moderator())
with check (public.is_forum_moderator());

create policy "Users can read own forum read markers"
on public.forum_topic_reads for select to authenticated
using (
  user_id = auth.uid()
  and exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id and public.can_access_course_forum(topic.course_id)
  )
);

create policy "Users can create own forum read markers"
on public.forum_topic_reads for insert to authenticated
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id and public.can_access_course_forum(topic.course_id)
  )
);

create policy "Users can update own forum read markers"
on public.forum_topic_reads for update to authenticated
using (
  user_id = auth.uid()
  and exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id and public.can_access_course_forum(topic.course_id)
  )
)
with check (
  user_id = auth.uid()
  and exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id and public.can_access_course_forum(topic.course_id)
  )
);

insert into public.forum_categories (name, slug, description, sort_order)
values
  ('General Discussion', 'general-discussion', 'General course conversations and shared ideas.', 10),
  ('Questions and Answers', 'questions-and-answers', 'Ask questions and help classmates understand the course.', 20),
  ('Course Resources', 'course-resources', 'Discuss course materials and useful learning resources.', 30)
on conflict (slug) do nothing;

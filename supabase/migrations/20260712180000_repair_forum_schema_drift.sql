-- Repairs forum schema drift discovered while walking through the pending
-- migrations in integration-docs/forum/SUPABASE_EXECUTION_GUIDE.md against
-- the live project.
--
-- Diagnosis: 20260711120000_create_course_forums.sql and
-- 20260711150000_add_instructor_forum_moderation.sql were confirmed already
-- applied (forum_categories/forum_topics/forum_replies/forum_topic_reads
-- exist, 'instructor' is in user_role, lms_course_instructors exists,
-- is_forum_moderator_for_course exists) -- but a live-definition audit
-- (pg_get_functiondef / pg_policies / information_schema.columns) found the
-- database is actually running an untracked, pre-review draft of migration
-- 1, not the version currently in this repository. This migration brings
-- every drifted object in line with the current, Codex-reviewed source
-- without touching anything that was already correct.
--
-- Confirmed drift, and what this migration fixes:
--   1. forum_topics.author_name / forum_replies.author_name -- a
--      denormalised display-name column from the pre-review draft. Not
--      present in any tracked migration, not read or written by any current
--      application code (verified: no match for "author_name" anywhere
--      under src/ or supabase/). Both tables are confirmed empty (0 rows),
--      so dropping it loses no data.
--   2. protect_forum_relationships() -- the live version has neither of the
--      two Codex-confirmed H-01 security fixes: it does not restore
--      title/body/category_id when a moderator (not the author) performs
--      the update, and it does not protect created_at at all, so an author
--      could repeatedly reset created_at to indefinitely extend their own
--      30-minute self-edit window. It also still references the
--      author_name column being removed by this migration.
--   3. set_forum_author_name() -- an old draft of what is now
--      set_forum_author_id() in this repository: wrong name, and its logic
--      derives and stores a display name instead of only forcing
--      author_id := auth.uid(). The two triggers that use it
--      (forum_topics_set_author, forum_replies_set_author) are dropped and
--      recreated against the current, correctly named function; the old
--      function is then dropped since nothing references it any more.
--   4. "Authors can edit their open topics" / "Authors can edit their
--      published replies" -- live policies are missing the 30-minute
--      edit-window check entirely, and do not allow the author's own
--      self-delete transition (status -> 'removed'). Both are dropped and
--      recreated under their current names ("...or self-delete their...")
--      with the full, reviewed condition set.
--   5. "Enrolled users can read course topics" / "Enrolled users can read
--      course replies" -- live policies are missing the
--      status <> 'removed' filter (and the topic.status <> 'removed' check,
--      for replies), so moderator-removed content is not actually hidden
--      from other students right now. Both are dropped and recreated with
--      the current condition set.
--
-- Everything below is drawn verbatim from the current
-- 20260711120000_create_course_forums.sql /
-- 20260711150000_add_instructor_forum_moderation.sql source, so the end
-- state matches exactly what those two (already-applied) migrations would
-- have produced if run against a clean database.

-- 1. Security-critical trigger function fix (create or replace: safe even
--    though the function already exists -- Postgres replaces the body in
--    place, and the two triggers that call it by name pick up the new
--    behaviour immediately, no DROP/CREATE needed for the triggers
--    themselves).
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

-- 2. Create the correctly-named/implemented author-assignment function.
--    This creates a new function object (the name differs from the live
--    set_forum_author_name, so this does not touch or replace that one) --
--    step 3 repoints the triggers to it, and step 4 drops the old one once
--    nothing references it.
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

-- 3. Repoint the two author-assignment triggers at the corrected function.
drop trigger if exists forum_topics_set_author on public.forum_topics;
create trigger forum_topics_set_author
before insert on public.forum_topics
for each row execute function public.set_forum_author_id();

drop trigger if exists forum_replies_set_author on public.forum_replies;
create trigger forum_replies_set_author
before insert on public.forum_replies
for each row execute function public.set_forum_author_id();

-- 4. Drop the now-unreferenced draft function.
drop function if exists public.set_forum_author_name();

-- 5. Author self-edit/self-delete policies: restore the 30-minute window
--    and the self-delete (status -> 'removed') transition.
drop policy if exists "Authors can edit their open topics" on public.forum_topics;
drop policy if exists "Authors can edit or self-delete their open topics" on public.forum_topics;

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

drop policy if exists "Authors can edit their published replies" on public.forum_replies;
drop policy if exists "Authors can edit or self-delete their published replies" on public.forum_replies;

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

-- 6. Read-visibility policies: restore the removed-content filter.
drop policy if exists "Enrolled users can read course topics" on public.forum_topics;

create policy "Enrolled users can read course topics"
on public.forum_topics for select to authenticated
using (
  public.is_forum_moderator()
  or (status <> 'removed' and public.can_access_course_forum(course_id))
);

drop policy if exists "Enrolled users can read course replies" on public.forum_replies;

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

-- 7. Drop the untracked, unused author_name columns so the schema matches
--    the current migration source exactly. This was observed safe (both
--    tables empty) at the time this migration was written, but that
--    observation is not, by itself, a guarantee for whatever environment
--    actually runs this file -- rows could have been created between the
--    audit and execution. The precondition below checks each table only
--    when its obsolete author_name column still exists. This lets the
--    migration run as a no-op on a populated clean schema while still
--    aborting rather than silently discarding populated legacy data.
--
--    If this ever fires: do not remove the guard to force the drop through.
--    Instead, decide deliberately whether to preserve the existing
--    author_name values (e.g. by copying them somewhere before dropping)
--    or leave the column in place -- both are legitimate outcomes, silent
--    data loss is not.
do $$
declare
  v_topic_has_author_name boolean;
  v_reply_has_author_name boolean;
  v_topic_rows bigint := 0;
  v_reply_rows bigint := 0;
begin
  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'forum_topics'
      and column_name = 'author_name'
  ) into v_topic_has_author_name;

  select exists (
    select 1 from information_schema.columns
    where table_schema = 'public'
      and table_name = 'forum_replies'
      and column_name = 'author_name'
  ) into v_reply_has_author_name;

  if v_topic_has_author_name then
    select count(*) into v_topic_rows from public.forum_topics;
  end if;

  if v_reply_has_author_name then
    select count(*) into v_reply_rows from public.forum_replies;
  end if;

  if (v_topic_has_author_name and v_topic_rows > 0)
    or (v_reply_has_author_name and v_reply_rows > 0) then
    raise exception 'Repair migration precondition failed: an obsolete author_name column still exists on populated forum data (forum_topics: column %, % row(s); forum_replies: column %, % row(s)). Do not remove this guard -- preserve the legacy values or leave the column in place before retrying.',
      v_topic_has_author_name, v_topic_rows, v_reply_has_author_name, v_reply_rows;
  end if;
end $$;

alter table public.forum_topics drop column if exists author_name;
alter table public.forum_replies drop column if exists author_name;

-- 8. Guarantee the three performance indexes exist (idempotent; no drift
--    was actually found here, this is a cheap belt-and-suspenders check).
create index if not exists forum_topics_course_activity_idx
on public.forum_topics (course_id, is_pinned desc, updated_at desc);
create index if not exists forum_topics_category_idx on public.forum_topics (category_id);
create index if not exists forum_replies_topic_created_idx on public.forum_replies (topic_id, created_at);

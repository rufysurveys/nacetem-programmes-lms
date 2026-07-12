-- Fixes a previously-undiscovered bug: author self-delete of a forum topic
-- or reply has never actually worked, on any correctly-applied copy of
-- migration 1 (20260711120000_create_course_forums.sql) -- this is not
-- related to the schema drift fixed by
-- 20260712180000_repair_forum_schema_drift.sql, and would reproduce on a
-- database that never had any drift at all.
--
-- Root cause (confirmed via EXPLAIN (VERBOSE) on a live UPDATE attempt,
-- 2026-07-12): PostgreSQL requires the *resulting* row of an UPDATE to
-- still satisfy the table's SELECT policy, in addition to the UPDATE
-- policy's own USING/WITH CHECK -- this is standard, documented RLS
-- behavior (a table's SELECT policy gates which rows a role may act on at
-- all, including the post-update state). "Enrolled users can read course
-- topics" (and the equivalent reply policy) only allow a non-moderator to
-- see rows where status <> 'removed'. Self-delete works by setting
-- status = 'removed'. So the instant an author's own self-delete UPDATE
-- would succeed, the resulting row would stop being visible to that same
-- author under the read policy -- and Postgres rejects the UPDATE outright
-- with "new row violates row-level security policy for table ...", even
-- though the author-specific update policy's own USING/WITH CHECK
-- conditions are fully satisfied.
--
-- Fix: extend both read policies so an author can always see their own
-- content regardless of removed status (moderators already could). This
-- resolves the RLS conflict and is also better UX -- both forum pages
-- already have dedicated rendering for an author's own removed content
-- (LmsForumTopicPage.tsx renders a "Removed" label rather than hiding it),
-- so the read policy silently hiding it entirely was itself inconsistent
-- with the rest of the feature's design, independent of the self-delete
-- bug this migration fixes.

drop policy if exists "Enrolled users can read course topics" on public.forum_topics;

create policy "Enrolled users can read course topics"
on public.forum_topics for select to authenticated
using (
  public.is_forum_moderator()
  or (
    public.can_access_course_forum(course_id)
    and (status <> 'removed' or author_id = auth.uid())
  )
);

drop policy if exists "Enrolled users can read course replies" on public.forum_replies;

create policy "Enrolled users can read course replies"
on public.forum_replies for select to authenticated
using (
  public.is_forum_moderator()
  or (
    exists (
      select 1 from public.forum_topics topic
      where topic.id = topic_id
        and topic.status <> 'removed'
        and public.can_access_course_forum(topic.course_id)
    )
    and (status <> 'removed' or author_id = auth.uid())
  )
);

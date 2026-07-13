-- Fixes a second instance of the same RLS conflict repaired by
-- 20260712190000_fix_forum_self_delete_visibility.sql, this time for
-- course-scoped instructor moderation rather than author self-delete.
--
-- Root cause (confirmed live, 2026-07-12, instructor RLS scenario 1): a
-- course-scoped instructor's moderation UPDATE (remove/restore someone
-- else's reply, or lock/remove a topic they didn't author) requires the
-- resulting row to still satisfy the table's SELECT policy, same as any
-- other UPDATE under RLS. The previous fix only added an exception for the
-- row's own author -- it did not add one for a moderator who is not that
-- author. A course-scoped instructor removing another user's reply (status
-- -> 'removed') is neither the author nor covered by is_forum_moderator()
-- (that function is global admin/super_admin only), so the read policy
-- still hid the just-removed row from them, and Postgres rejected the
-- UPDATE with "new row violates row-level security policy for table
-- forum_replies" -- even though the moderation UPDATE policy's own
-- USING/WITH CHECK conditions were fully satisfied.
--
-- Fix: extend both read policies so a course-scoped instructor moderator
-- (is_forum_moderator_for_course()) can also see removed content within
-- their assigned course, the same way a global moderator already could via
-- is_forum_moderator(). This is strictly additive to the previous fix, not
-- a replacement of it -- authors keep seeing their own removed content too.

drop policy if exists "Enrolled users can read course topics" on public.forum_topics;

create policy "Enrolled users can read course topics"
on public.forum_topics for select to authenticated
using (
  public.is_forum_moderator()
  or public.is_forum_moderator_for_course(course_id)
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
  or exists (
    select 1 from public.forum_topics topic
    where topic.id = topic_id
      and public.is_forum_moderator_for_course(topic.course_id)
  )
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

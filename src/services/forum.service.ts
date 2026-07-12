import { supabase } from '../lib/supabase/client';
import type {
  ForumCategory,
  ForumReply,
  ForumReplyStatus,
  ForumTopic,
  ForumTopicDetail,
  ForumTopicStatus,
  Paginated,
} from '../types/forum';

const TOPICS_PAGE_SIZE = 20;
const REPLIES_PAGE_SIZE = 20;

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

async function currentUserId() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('You must be signed in to use the forum.');
  return data.user.id;
}

export async function getForumCategories() {
  const { data, error } = await requireSupabase()
    .from('forum_categories')
    .select('id,name,slug,description,sort_order,is_active')
    .eq('is_active', true)
    .order('sort_order');
  if (error) throw error;
  return (data ?? []) as ForumCategory[];
}

export async function getCourseForumTopics(
  courseId: string,
  page = 0,
): Promise<Paginated<ForumTopic>> {
  const userId = await currentUserId();
  const from = page * TOPICS_PAGE_SIZE;
  const to = from + TOPICS_PAGE_SIZE - 1;

  const { data, error, count } = await requireSupabase()
    .from('forum_topics')
    .select(
      '*, author:profiles!forum_topics_author_id_fkey(id,full_name), category:forum_categories(id,name,slug), reply_count:forum_replies(count), read_markers:forum_topic_reads(last_read_at)',
      { count: 'exact' },
    )
    .eq('course_id', courseId)
    .eq('read_markers.user_id', userId)
    .neq('status', 'removed')
    .order('is_pinned', { ascending: false })
    .order('updated_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  return {
    items: (data ?? []) as unknown as ForumTopic[],
    total: count ?? 0,
    page,
    pageSize: TOPICS_PAGE_SIZE,
  };
}

export async function createForumTopic(values: {
  courseId: string;
  categoryId: string;
  title: string;
  body: string;
}) {
  const userId = await currentUserId();
  const { data, error } = await requireSupabase()
    .from('forum_topics')
    .insert({
      course_id: values.courseId,
      category_id: values.categoryId,
      author_id: userId,
      title: values.title.trim(),
      body: values.body.trim(),
    })
    .select('id')
    .single();
  if (error) throw error;
  return data.id as string;
}

export async function getForumTopic(topicId: string) {
  const { data, error } = await requireSupabase()
    .from('forum_topics')
    .select('*, author:profiles!forum_topics_author_id_fkey(id,full_name), category:forum_categories(id,name,slug)')
    .eq('id', topicId)
    .maybeSingle();
  if (error) throw error;
  return data as unknown as ForumTopicDetail | null;
}

export async function getForumReplies(
  topicId: string,
  page = 0,
): Promise<Paginated<ForumReply>> {
  const from = page * REPLIES_PAGE_SIZE;
  const to = from + REPLIES_PAGE_SIZE - 1;

  const { data, error, count } = await requireSupabase()
    .from('forum_replies')
    .select('*, author:profiles(id,full_name)', { count: 'exact' })
    .eq('topic_id', topicId)
    .order('created_at', { ascending: true })
    .range(from, to);

  if (error) throw error;

  return {
    items: (data ?? []) as unknown as ForumReply[],
    total: count ?? 0,
    page,
    pageSize: REPLIES_PAGE_SIZE,
  };
}

export async function markForumTopicRead(topicId: string) {
  const userId = await currentUserId();
  const { error } = await requireSupabase()
    .from('forum_topic_reads')
    .upsert(
      { topic_id: topicId, user_id: userId, last_read_at: new Date().toISOString() },
      { onConflict: 'topic_id,user_id' },
    );
  if (error) throw error;
}

export async function createForumReply(topicId: string, body: string) {
  const userId = await currentUserId();
  const { error } = await requireSupabase()
    .from('forum_replies')
    .insert({ topic_id: topicId, author_id: userId, body: body.trim() });
  if (error) throw error;
}

export async function updateForumTopic(topicId: string, values: { title: string; body: string }) {
  const { error } = await requireSupabase()
    .from('forum_topics')
    .update({ title: values.title.trim(), body: values.body.trim() })
    .eq('id', topicId);
  if (error) throw error;
}

export async function updateForumReply(replyId: string, body: string) {
  const { error } = await requireSupabase()
    .from('forum_replies')
    .update({ body: body.trim() })
    .eq('id', replyId);
  if (error) throw error;
}

/** Author-initiated soft delete. Enforced by "Authors can edit or self-delete..." RLS
 * (30-minute window, or blocked once a reply exists) — the app only offers the button
 * within that window, but the database is the real authority. */
export async function deleteOwnForumTopic(topicId: string) {
  const { error } = await requireSupabase()
    .from('forum_topics')
    .update({ status: 'removed' as ForumTopicStatus })
    .eq('id', topicId);
  if (error) throw error;
}

export async function deleteOwnForumReply(replyId: string) {
  const { error } = await requireSupabase()
    .from('forum_replies')
    .update({ status: 'removed' as ForumReplyStatus })
    .eq('id', replyId);
  if (error) throw error;
}

export async function moderateForumTopic(
  topicId: string,
  values: { status?: ForumTopicStatus; is_pinned?: boolean },
) {
  const { error } = await requireSupabase().from('forum_topics').update(values).eq('id', topicId);
  if (error) throw error;
}

export async function moderateForumReply(replyId: string, status: ForumReplyStatus) {
  const { error } = await requireSupabase().from('forum_replies').update({ status }).eq('id', replyId);
  if (error) throw error;
}

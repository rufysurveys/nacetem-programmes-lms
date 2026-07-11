import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { isAdminRole, isInstructorRole } from '../../lib/auth/roles';
import { isAssignedToCourse } from '../../services/instructor.service';
import {
  createForumReply,
  deleteOwnForumReply,
  deleteOwnForumTopic,
  getForumReplies,
  getForumTopic,
  markForumTopicRead,
  moderateForumReply,
  moderateForumTopic,
  updateForumReply,
  updateForumTopic,
} from '../../services/forum.service';
import type { ForumReply, ForumTopicDetail, ForumTopicStatus } from '../../types/forum';

const EDIT_WINDOW_MS = 30 * 60 * 1000;

function withinEditWindow(createdAt: string) {
  return Date.now() - new Date(createdAt).getTime() < EDIT_WINDOW_MS;
}

export function LmsForumTopicPage() {
  const { courseId, topicId } = useParams();
  const { profile } = useAuth();
  const [topic, setTopic] = useState<ForumTopicDetail | null>(null);
  const [replies, setReplies] = useState<ForumReply[]>([]);
  const [repliesTotal, setRepliesTotal] = useState(0);
  const [repliesPage, setRepliesPage] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [replyBody, setReplyBody] = useState('');
  const [editingId, setEditingId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editBody, setEditBody] = useState('');
  const [isAssignedInstructor, setIsAssignedInstructor] = useState(false);

  const globalModerator = isAdminRole(profile?.role);
  const moderator = globalModerator || (isInstructorRole(profile?.role) && isAssignedInstructor);

  const loadTopic = useCallback(async () => {
    if (!topicId) return;
    const [topicResult, repliesResult] = await Promise.all([
      getForumTopic(topicId),
      getForumReplies(topicId, 0),
    ]);
    setTopic(topicResult);
    setReplies(repliesResult.items);
    setRepliesTotal(repliesResult.total);
    setRepliesPage(0);
    if (topicResult) await markForumTopicRead(topicId);
  }, [topicId]);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    loadTopic()
      .catch((loadError) => mounted && setError(loadError instanceof Error ? loadError.message : 'Unable to load this discussion.'))
      .finally(() => mounted && setLoading(false));
    return () => { mounted = false; };
  }, [loadTopic]);

  useEffect(() => {
    let mounted = true;
    if (!courseId || !isInstructorRole(profile?.role)) {
      setIsAssignedInstructor(false);
      return;
    }
    isAssignedToCourse(courseId)
      .then((assigned) => mounted && setIsAssignedInstructor(assigned))
      .catch(() => mounted && setIsAssignedInstructor(false));
    return () => { mounted = false; };
  }, [courseId, profile?.role]);

  async function loadMoreReplies() {
    if (!topicId) return;
    setLoadingMore(true);
    setError(null);
    try {
      const nextPage = repliesPage + 1;
      const result = await getForumReplies(topicId, nextPage);
      setReplies((current) => [...current, ...result.items]);
      setRepliesPage(result.page);
      setRepliesTotal(result.total);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load more replies.');
    } finally {
      setLoadingMore(false);
    }
  }

  async function refresh(action: () => Promise<void>) {
    setWorking(true); setError(null);
    try { await action(); await loadTopic(); }
    catch (actionError) { setError(actionError instanceof Error ? actionError.message : 'Unable to update the discussion.'); }
    finally { setWorking(false); }
  }

  async function submitReply(event: FormEvent) {
    event.preventDefault();
    if (!topicId || !replyBody.trim()) return;
    await refresh(async () => { await createForumReply(topicId, replyBody); setReplyBody(''); });
  }

  function beginTopicEdit() { if (!topic) return; setEditingId(topic.id); setEditTitle(topic.title); setEditBody(topic.body); }
  function beginReplyEdit(reply: ForumReply) { setEditingId(reply.id); setEditBody(reply.body); }

  async function deleteTopic() {
    if (!topic || !window.confirm('Delete this topic? This cannot be undone by you afterwards.')) return;
    await refresh(() => deleteOwnForumTopic(topic.id));
  }

  async function deleteReply(reply: ForumReply) {
    if (!window.confirm('Delete this reply? This cannot be undone by you afterwards.')) return;
    await refresh(() => deleteOwnForumReply(reply.id));
  }

  if (loading) return <LoadingState title="Loading discussion" description="Fetching the topic and replies." />;
  if (!topic) return <section className="mx-auto max-w-7xl px-4 py-10"><Alert tone="error">{error ?? 'This discussion is unavailable.'}</Alert></section>;

  const canReply = topic.status === 'open';
  const isTopicAuthor = topic.author_id === profile?.id;
  const topicWithinWindow = withinEditWindow(topic.created_at) || repliesTotal === 0;
  const canEditOrDeleteTopic = isTopicAuthor && topic.status === 'open' && topicWithinWindow;
  const authorLabel = topic.author?.full_name || 'Learner';

  return (
    <PageShell eyebrow={topic.category?.name ?? 'Course forum'} title={topic.title} description={`Started by ${authorLabel}`}>
      <div className="space-y-5">
        <Link to={`/lms/courses/${courseId}/forum`} className="text-sm font-semibold text-brand-700 hover:underline">Back to forum</Link>
        {error ? <Alert tone="error">{error}</Alert> : null}
        {topic.status !== 'open' ? (
          <Alert tone="info">
            This topic is <span className="font-semibold capitalize">{topic.status}</span>.
            {topic.status === 'locked' || topic.status === 'archived' ? ' It remains visible for reference, but no new replies can be added.' : null}
          </Alert>
        ) : null}
        {moderator ? (
          <section className="flex flex-wrap gap-2 rounded border border-slate-200 bg-slate-50 p-3" aria-label="Moderation controls">
            <button disabled={working} onClick={() => refresh(() => moderateForumTopic(topic.id, { is_pinned: !topic.is_pinned }))} className="rounded border border-slate-300 px-3 py-2 text-xs font-semibold">{topic.is_pinned ? 'Unpin' : 'Pin'}</button>
            {(['open', 'locked', 'archived', 'removed'] as ForumTopicStatus[]).map((status) => <button key={status} disabled={working || topic.status === status} onClick={() => refresh(() => moderateForumTopic(topic.id, { status }))} className="rounded border border-slate-300 px-3 py-2 text-xs font-semibold capitalize">{status}</button>)}
          </section>
        ) : null}

        <article className="rounded border border-slate-200 bg-white p-5 shadow-soft">
          {editingId === topic.id ? (
            <form onSubmit={(event) => { event.preventDefault(); refresh(async () => { await updateForumTopic(topic.id, { title: editTitle, body: editBody }); setEditingId(null); }); }} className="space-y-3">
              <input aria-label="Topic title" value={editTitle} onChange={(event) => setEditTitle(event.target.value)} minLength={3} maxLength={160} required className="w-full rounded border border-slate-300 px-3 py-2 font-semibold" />
              <textarea aria-label="Topic body" value={editBody} onChange={(event) => setEditBody(event.target.value)} required maxLength={10000} rows={6} className="w-full rounded border border-slate-300 px-3 py-2" />
              <div className="flex gap-2"><button disabled={working} className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Save</button><button type="button" onClick={() => setEditingId(null)} className="rounded border px-4 py-2 text-sm">Cancel</button></div>
            </form>
          ) : (
            <>
              {topic.status === 'removed' ? <p className="mb-3 text-xs font-semibold uppercase tracking-wide text-rose-700">Removed</p> : null}
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{topic.body}</p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                <span>{authorLabel}</span>
                {isTopicAuthor ? (
                  <div className="flex gap-3">
                    {canEditOrDeleteTopic ? <button onClick={beginTopicEdit} className="font-semibold text-brand-700">Edit post</button> : null}
                    {canEditOrDeleteTopic ? <button disabled={working} onClick={deleteTopic} className="font-semibold text-rose-700">Delete</button> : null}
                  </div>
                ) : null}
              </div>
              {isTopicAuthor && topic.status === 'open' && !topicWithinWindow ? (
                <p className="mt-2 text-xs text-slate-400">Editing is no longer available: the 30-minute window has passed and replies have been posted.</p>
              ) : null}
            </>
          )}
        </article>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-950">Replies ({repliesTotal})</h2>
          {replies.length === 0 ? <Alert>No replies yet. Be the first to respond.</Alert> : replies.map((reply) => {
            const isReplyAuthor = reply.author_id === profile?.id;
            const canEditOrDeleteReply = isReplyAuthor && reply.status === 'published' && topic.status === 'open' && withinEditWindow(reply.created_at);
            const replyAuthorLabel = reply.author?.full_name || 'Learner';
            return (
              <article key={reply.id} className="rounded border border-slate-200 bg-white p-5">
                {editingId === reply.id ? (
                  <form onSubmit={(event) => { event.preventDefault(); refresh(async () => { await updateForumReply(reply.id, editBody); setEditingId(null); }); }} className="space-y-3"><textarea aria-label="Reply body" value={editBody} onChange={(event) => setEditBody(event.target.value)} required maxLength={10000} rows={4} className="w-full rounded border border-slate-300 px-3 py-2" /><div className="flex gap-2"><button disabled={working} className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white">Save</button><button type="button" onClick={() => setEditingId(null)} className="rounded border px-4 py-2 text-sm">Cancel</button></div></form>
                ) : (
                  <>
                    {reply.status === 'removed' ? <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-rose-700">Removed</p> : null}
                    <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700">{reply.body}</p>
                  </>
                )}
                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
                  <span>{replyAuthorLabel}</span>
                  <div className="flex gap-3">
                    {canEditOrDeleteReply ? <button onClick={() => beginReplyEdit(reply)} className="font-semibold text-brand-700">Edit</button> : null}
                    {canEditOrDeleteReply ? <button disabled={working} onClick={() => deleteReply(reply)} className="font-semibold text-rose-700">Delete</button> : null}
                    {moderator ? <button disabled={working} onClick={() => refresh(() => moderateForumReply(reply.id, reply.status === 'removed' ? 'published' : 'removed'))} className="font-semibold text-rose-700">{reply.status === 'removed' ? 'Restore' : 'Remove'}</button> : null}
                  </div>
                </div>
              </article>
            );
          })}
          {replies.length < repliesTotal ? (
            <button
              type="button"
              onClick={loadMoreReplies}
              disabled={loadingMore}
              className="w-full rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {loadingMore ? 'Loading…' : 'Load more replies'}
            </button>
          ) : null}
        </section>

        {canReply ? <form onSubmit={submitReply} className="space-y-3 rounded border border-slate-200 bg-white p-5"><label className="block text-sm font-semibold text-slate-700">Add a reply<textarea value={replyBody} onChange={(event) => setReplyBody(event.target.value)} required maxLength={10000} rows={5} className="mt-2 w-full rounded border border-slate-300 px-3 py-2" /></label><button disabled={working} className="rounded bg-brand-700 px-5 py-2 text-sm font-semibold text-white disabled:opacity-60">{working ? 'Posting…' : 'Post reply'}</button></form> : <Alert>This topic is {topic.status} and is not accepting replies.</Alert>}
      </div>
    </PageShell>
  );
}

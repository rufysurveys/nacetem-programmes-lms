import { SlidersHorizontal } from 'lucide-react';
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
const fieldClass =
  'w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:ring-brand-400/10';
const softButtonClass =
  'rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10';
const primaryButtonClass =
  'rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-[#0B0F19]';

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
      .catch((loadError) => {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load this discussion.');
        }
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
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

    return () => {
      mounted = false;
    };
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
    setWorking(true);
    setError(null);
    try {
      await action();
      await loadTopic();
    } catch (actionError) {
      setError(actionError instanceof Error ? actionError.message : 'Unable to update the discussion.');
    } finally {
      setWorking(false);
    }
  }

  async function submitReply(event: FormEvent) {
    event.preventDefault();
    if (!topicId || !replyBody.trim()) return;
    await refresh(async () => {
      await createForumReply(topicId, replyBody);
      setReplyBody('');
    });
  }

  function beginTopicEdit() {
    if (!topic) return;
    setEditingId(topic.id);
    setEditTitle(topic.title);
    setEditBody(topic.body);
  }

  function beginReplyEdit(reply: ForumReply) {
    setEditingId(reply.id);
    setEditBody(reply.body);
  }

  async function deleteTopic() {
    if (!topic || !window.confirm('Delete this topic? This cannot be undone by you afterwards.')) return;
    await refresh(() => deleteOwnForumTopic(topic.id));
  }

  async function deleteReply(reply: ForumReply) {
    if (!window.confirm('Delete this reply? This cannot be undone by you afterwards.')) return;
    await refresh(() => deleteOwnForumReply(reply.id));
  }

  if (loading) return <LoadingState title="Loading discussion" description="Fetching the topic and replies." />;

  if (!topic) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10">
        <Alert tone="error">{error ?? 'This discussion is unavailable.'}</Alert>
      </section>
    );
  }

  const canReply = topic.status === 'open';
  const isTopicAuthor = topic.author_id === profile?.id;
  const topicWithinWindow = withinEditWindow(topic.created_at) || repliesTotal === 0;
  const canEditOrDeleteTopic = isTopicAuthor && topic.status === 'open' && topicWithinWindow;
  const authorLabel = topic.author?.full_name || 'Learner';

  return (
    <PageShell
      eyebrow={topic.category?.name ?? 'Course forum'}
      title={topic.title}
      description={`Started by ${authorLabel}`}
    >
      <div className="space-y-5">
        <Link to={`/lms/courses/${courseId}/forum`} className="text-sm font-semibold text-brand-700 hover:underline dark:text-emerald-300">
          Back to forum
        </Link>
        {error ? <Alert tone="error">{error}</Alert> : null}
        {topic.status !== 'open' ? (
          <Alert tone="info">
            This topic is <span className="font-semibold capitalize">{topic.status}</span>.
            {topic.status === 'locked' || topic.status === 'archived'
              ? ' It remains visible for reference, but no new replies can be added.'
              : null}
          </Alert>
        ) : null}
        {moderator ? (
          <details className="surface-muted relative inline-block p-1" aria-label="Moderation controls">
            <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-full px-3 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-white/10 [&::-webkit-details-marker]:hidden">
              <SlidersHorizontal className="h-4 w-4" aria-hidden="true" />
              Moderation
            </summary>
            <div className="surface-popover absolute left-0 z-10 mt-2 grid min-w-52 gap-1 p-2">
              <button
                disabled={working}
                onClick={() => refresh(() => moderateForumTopic(topic.id, { is_pinned: !topic.is_pinned }))}
                className="rounded-md px-3 py-2 text-left text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-60 dark:text-slate-200 dark:hover:bg-white/10"
              >
                {topic.is_pinned ? 'Unpin' : 'Pin'}
              </button>
              {(['open', 'locked', 'archived', 'removed'] as ForumTopicStatus[]).map((status) => (
                <button
                  key={status}
                  disabled={working || topic.status === status}
                  onClick={() => refresh(() => moderateForumTopic(topic.id, { status }))}
                  className="rounded-md px-3 py-2 text-left text-xs font-semibold capitalize text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:text-slate-200 dark:hover:bg-white/10"
                >
                  {status}
                </button>
              ))}
            </div>
          </details>
        ) : null}

        <article className="surface-card p-5">
          {editingId === topic.id ? (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                refresh(async () => {
                  await updateForumTopic(topic.id, { title: editTitle, body: editBody });
                  setEditingId(null);
                });
              }}
              className="space-y-3"
            >
              <input
                aria-label="Topic title"
                value={editTitle}
                onChange={(event) => setEditTitle(event.target.value)}
                minLength={3}
                maxLength={160}
                required
                className={`${fieldClass} font-semibold`}
              />
              <textarea
                aria-label="Topic body"
                value={editBody}
                onChange={(event) => setEditBody(event.target.value)}
                required
                maxLength={10000}
                rows={6}
                className={fieldClass}
              />
              <div className="flex gap-2">
                <button disabled={working} className={primaryButtonClass}>Save</button>
                <button type="button" onClick={() => setEditingId(null)} className={softButtonClass}>Cancel</button>
              </div>
            </form>
          ) : (
            <>
              {topic.status === 'removed' ? (
                <p className="mb-3 w-fit rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-red-800 ring-1 ring-red-200/70 dark:bg-red-400/10 dark:text-red-100 dark:ring-red-300/15">
                  Removed
                </p>
              ) : null}
              <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700 dark:text-slate-200">
                {topic.body}
              </p>
              <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                <span>{authorLabel}</span>
                {isTopicAuthor ? (
                  <div className="flex gap-3">
                    {canEditOrDeleteTopic ? <button onClick={beginTopicEdit} className="font-semibold text-brand-700 dark:text-emerald-300">Edit post</button> : null}
                    {canEditOrDeleteTopic ? <button disabled={working} onClick={deleteTopic} className="font-semibold text-red-700 disabled:opacity-60 dark:text-red-200">Delete</button> : null}
                  </div>
                ) : null}
              </div>
              {isTopicAuthor && topic.status === 'open' && !topicWithinWindow ? (
                <p className="mt-2 text-xs text-slate-400">
                  Editing is no longer available: the 30-minute window has passed and replies have been posted.
                </p>
              ) : null}
            </>
          )}
        </article>

        <section className="space-y-3">
          <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">Replies ({repliesTotal})</h2>
          {replies.length === 0 ? (
            <Alert>No replies yet. Be the first to respond.</Alert>
          ) : (
            replies.map((reply) => {
              const isReplyAuthor = reply.author_id === profile?.id;
              const canEditOrDeleteReply =
                isReplyAuthor && reply.status === 'published' && topic.status === 'open' && withinEditWindow(reply.created_at);
              const replyAuthorLabel = reply.author?.full_name || 'Learner';

              return (
                <article key={reply.id} className="surface-card p-5">
                  {editingId === reply.id ? (
                    <form
                      onSubmit={(event) => {
                        event.preventDefault();
                        refresh(async () => {
                          await updateForumReply(reply.id, editBody);
                          setEditingId(null);
                        });
                      }}
                      className="space-y-3"
                    >
                      <textarea
                        aria-label="Reply body"
                        value={editBody}
                        onChange={(event) => setEditBody(event.target.value)}
                        required
                        maxLength={10000}
                        rows={4}
                        className={fieldClass}
                      />
                      <div className="flex gap-2">
                        <button disabled={working} className={primaryButtonClass}>Save</button>
                        <button type="button" onClick={() => setEditingId(null)} className={softButtonClass}>Cancel</button>
                      </div>
                    </form>
                  ) : (
                    <>
                      {reply.status === 'removed' ? (
                        <p className="mb-2 w-fit rounded-full bg-red-50 px-2.5 py-1 text-xs font-semibold uppercase tracking-wide text-red-800 ring-1 ring-red-200/70 dark:bg-red-400/10 dark:text-red-100 dark:ring-red-300/15">
                          Removed
                        </p>
                      ) : null}
                      <p className="whitespace-pre-wrap break-words text-sm leading-7 text-slate-700 dark:text-slate-200">
                        {reply.body}
                      </p>
                    </>
                  )}
                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500 dark:text-slate-400">
                    <span>{replyAuthorLabel}</span>
                    <div className="flex gap-3">
                      {canEditOrDeleteReply ? <button onClick={() => beginReplyEdit(reply)} className="font-semibold text-brand-700 dark:text-emerald-300">Edit</button> : null}
                      {canEditOrDeleteReply ? <button disabled={working} onClick={() => deleteReply(reply)} className="font-semibold text-red-700 disabled:opacity-60 dark:text-red-200">Delete</button> : null}
                      {moderator ? (
                        <button
                          disabled={working}
                          onClick={() => refresh(() => moderateForumReply(reply.id, reply.status === 'removed' ? 'published' : 'removed'))}
                          className="font-semibold text-red-700 disabled:opacity-60 dark:text-red-200"
                        >
                          {reply.status === 'removed' ? 'Restore' : 'Remove'}
                        </button>
                      ) : null}
                    </div>
                  </div>
                </article>
              );
            })
          )}
          {replies.length < repliesTotal ? (
            <button
              type="button"
              onClick={loadMoreReplies}
              disabled={loadingMore}
              className={`w-full ${softButtonClass}`}
            >
              {loadingMore ? 'Loading...' : 'Load more replies'}
            </button>
          ) : null}
        </section>

        {canReply ? (
          <form onSubmit={submitReply} className="surface-card space-y-3 p-5">
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Add a reply
              <textarea
                value={replyBody}
                onChange={(event) => setReplyBody(event.target.value)}
                required
                maxLength={10000}
                rows={5}
                className={`mt-2 ${fieldClass}`}
              />
            </label>
            <button disabled={working} className={primaryButtonClass}>
              {working ? 'Posting...' : 'Post reply'}
            </button>
          </form>
        ) : (
          <Alert>This topic is {topic.status} and is not accepting replies.</Alert>
        )}
      </div>
    </PageShell>
  );
}

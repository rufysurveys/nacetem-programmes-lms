import { MessageCircle, Pin, Plus } from 'lucide-react';
import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { isInstructorRole } from '../../lib/auth/roles';
import { createForumTopic, getCourseForumTopics, getForumCategories } from '../../services/forum.service';
import { getStudentCourseDetail } from '../../services/lms.service';
import type { ForumCategory, ForumTopic } from '../../types/forum';

const fieldClass =
  'mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:ring-brand-400/10';

export function LmsForumPage() {
  const { courseId } = useParams();
  const navigate = useNavigate();
  const { profile } = useAuth();
  const instructor = isInstructorRole(profile?.role);
  const backHref = instructor ? '/instructor' : courseId ? `/lms/courses/${courseId}` : '/lms';
  const backLabel = instructor ? 'Back to your courses' : 'Back to course';
  const [courseTitle, setCourseTitle] = useState('Course forum');
  const [categories, setCategories] = useState<ForumCategory[]>([]);
  const [topics, setTopics] = useState<ForumTopic[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [showComposer, setShowComposer] = useState(false);
  const [categoryId, setCategoryId] = useState('');
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');

  const loadTopics = useCallback(
    async (targetPage: number) => {
      if (!courseId) return;
      const topicResult = await getCourseForumTopics(courseId, targetPage);
      setTopics(topicResult.items);
      setTotal(topicResult.total);
      setPage(topicResult.page);
      setPageSize(topicResult.pageSize);
    },
    [courseId],
  );

  useEffect(() => {
    if (!courseId) {
      setError('Course ID is missing.');
      setLoading(false);
      return;
    }

    let mounted = true;
    Promise.all([getStudentCourseDetail(courseId), getForumCategories(), getCourseForumTopics(courseId, 0)])
      .then(([courseResult, categoryResult, topicResult]) => {
        if (!mounted) return;
        if (!courseResult) throw new Error('This course forum is not available for your account.');
        setCourseTitle(`${courseResult.course.title} forum`);
        setCategories(categoryResult);
        setCategoryId(categoryResult[0]?.id ?? '');
        setTopics(topicResult.items);
        setTotal(topicResult.total);
        setPage(topicResult.page);
        setPageSize(topicResult.pageSize);
      })
      .catch((loadError) => {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load the forum.');
        }
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [courseId]);

  async function submitTopic(event: FormEvent) {
    event.preventDefault();
    if (!courseId || !categoryId || title.trim().length < 3 || !body.trim()) return;
    setSubmitting(true);
    setError(null);
    try {
      const topicId = await createForumTopic({ courseId, categoryId, title, body });
      navigate(`/lms/courses/${courseId}/forum/topics/${topicId}`);
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to create the topic.');
      setSubmitting(false);
    }
  }

  async function goToPage(targetPage: number) {
    setError(null);
    try {
      await loadTopics(targetPage);
    } catch (pageError) {
      setError(pageError instanceof Error ? pageError.message : 'Unable to load that page.');
    }
  }

  if (loading) return <LoadingState title="Loading forum" description="Fetching course discussions." />;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <PageShell
      eyebrow="Course discussion"
      title={courseTitle}
      description="Ask questions, share ideas, and learn with your course community."
    >
      <div className="space-y-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <Link to={backHref} className="text-sm font-semibold text-brand-700 hover:underline dark:text-emerald-300">
            {backLabel}
          </Link>
          <button
            type="button"
            onClick={() => setShowComposer((value) => !value)}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-slate-950 px-4 py-2 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 sm:w-auto dark:bg-slate-100 dark:text-[#0B0F19] dark:hover:bg-white"
          >
            <Plus className="h-4 w-4" aria-hidden="true" /> New topic
          </button>
        </div>
        {error ? <Alert tone="error">{error}</Alert> : null}

        {showComposer ? (
          <form onSubmit={submitTopic} className="surface-card space-y-4 p-5">
            <h2 className="text-xl font-bold text-slate-950 dark:text-slate-50">Start a discussion</h2>
            {categories.length === 0 ? (
              <Alert tone="error">No discussion categories are available yet. Please try again later.</Alert>
            ) : null}
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Category
              <select
                value={categoryId}
                onChange={(event) => setCategoryId(event.target.value)}
                required
                className={fieldClass}
              >
                {categories.map((category) => (
                  <option key={category.id} value={category.id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Title
              <input
                value={title}
                onChange={(event) => setTitle(event.target.value)}
                minLength={3}
                maxLength={160}
                required
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
              Message
              <textarea
                value={body}
                onChange={(event) => setBody(event.target.value)}
                maxLength={10000}
                required
                rows={6}
                className={fieldClass}
              />
            </label>
            <button
              disabled={submitting || categories.length === 0}
              className="rounded-full bg-slate-950 px-5 py-2 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60 dark:bg-slate-100 dark:text-[#0B0F19]"
            >
              {submitting ? 'Posting...' : 'Post topic'}
            </button>
          </form>
        ) : null}

        {error ? null : topics.length === 0 ? (
          <section className="surface-card p-6 text-center">
            <MessageCircle className="mx-auto h-8 w-8 text-brand-700 dark:text-emerald-300" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-bold text-slate-950 dark:text-slate-50">No discussions yet</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              Start the first topic for this course.
            </p>
          </section>
        ) : (
          <div className="space-y-3">
            {topics.map((topic) => {
              const lastRead = topic.read_markers?.[0]?.last_read_at;
              const unread = !lastRead || new Date(topic.updated_at) > new Date(lastRead);

              return (
                <Link
                  key={topic.id}
                  to={`/lms/courses/${courseId}/forum/topics/${topic.id}`}
                  className="surface-card block p-5 transition hover:-translate-y-0.5 hover:shadow-lift"
                >
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2 text-xs font-semibold uppercase tracking-wide text-accent-600 dark:text-amber-300">
                        {topic.is_pinned ? <Pin className="h-4 w-4" aria-label="Pinned" /> : null}
                        <span>{topic.category?.name ?? 'Discussion'}</span>
                        {unread ? (
                          <span className="rounded-full bg-brand-50 px-2 py-1 text-brand-900 ring-1 ring-brand-100 dark:bg-brand-400/10 dark:text-brand-100 dark:ring-brand-300/15">
                            Unread
                          </span>
                        ) : null}
                      </div>
                      <h2 className="mt-2 break-words text-lg font-bold text-slate-950 dark:text-slate-50">
                        {topic.title}
                      </h2>
                      <p className="mt-2 line-clamp-2 break-words text-sm text-slate-600 dark:text-slate-300">
                        {topic.body}
                      </p>
                    </div>
                    <div className="shrink-0 text-left text-xs font-medium text-slate-500 dark:text-slate-400 sm:text-right">
                      <p>{topic.reply_count?.[0]?.count ?? 0} replies</p>
                      <p className="mt-1">{topic.status}</p>
                    </div>
                  </div>
                </Link>
              );
            })}
          </div>
        )}

        {!error && totalPages > 1 ? (
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 0}
              className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Page {page + 1} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page + 1 >= totalPages}
              className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-200 disabled:cursor-not-allowed disabled:opacity-50 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
            >
              Next
            </button>
          </div>
        ) : null}
      </div>
    </PageShell>
  );
}

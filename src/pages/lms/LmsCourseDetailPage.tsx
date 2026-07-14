import { ArrowLeft, ArrowRight, CheckCircle2, Download, MessageCircle, PlayCircle } from 'lucide-react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { Card } from '../../components/ui/Card';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Progress } from '../../components/ui/Progress';
import { LessonNavigator } from '../../components/lms/LessonNavigator';
import { useLmsAccess } from '../../hooks/useLmsAccess';
import {
  getLmsMaterialUrl,
  getStudentCourseDetail,
  markLessonComplete,
  videoEmbedUrl,
} from '../../services/lms.service';
import type { LmsCourseWithModules, LmsLesson } from '../../types/lms';

export function LmsCourseDetailPage() {
  const { courseId } = useParams();
  const { isPaymentExempt } = useLmsAccess();
  const [searchParams, setSearchParams] = useSearchParams();
  const [course, setCourse] = useState<LmsCourseWithModules | null>(null);
  const [completedLessonIds, setCompletedLessonIds] = useState<Set<string>>(new Set());
  const [loading, setLoading] = useState(true);
  const [workingLessonId, setWorkingLessonId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) {
      setLoading(false);
      setError('Course ID is missing.');
      return;
    }

    const currentCourseId = courseId;
    let mounted = true;

    async function loadCourse() {
      setLoading(true);
      setError(null);

      try {
        const result = await getStudentCourseDetail(currentCourseId);

        if (!mounted) {
          return;
        }

        if (!result) {
          setCourse(null);
          return;
        }

        setCourse(result.course);
        setCompletedLessonIds(result.completedLessonIds);
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load course.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCourse();

    return () => {
      mounted = false;
    };
  }, [courseId]);

  const flattenedLessons = useMemo(
    () => course?.modules.flatMap((module) => module.lessons) ?? [],
    [course],
  );

  const activeLessonId = useMemo(() => {
    const requested = searchParams.get('lesson');

    if (requested && flattenedLessons.some((lesson) => lesson.id === requested)) {
      return requested;
    }

    return flattenedLessons[0]?.id ?? null;
  }, [flattenedLessons, searchParams]);

  const activeLesson: LmsLesson | undefined = flattenedLessons.find(
    (lesson) => lesson.id === activeLessonId,
  );
  const activeLessonIndex = flattenedLessons.findIndex((lesson) => lesson.id === activeLessonId);

  function selectLesson(lessonId: string) {
    setSearchParams((current) => {
      const next = new URLSearchParams(current);
      next.set('lesson', lessonId);
      return next;
    });
  }

  async function completeLesson(lessonId: string) {
    setWorkingLessonId(lessonId);
    setError(null);
    setMessage(null);

    try {
      await markLessonComplete(lessonId);
      setCompletedLessonIds((current) => new Set([...current, lessonId]));
      setMessage('Lesson marked complete.');
    } catch (completeError) {
      setError(
        completeError instanceof Error ? completeError.message : 'Unable to complete lesson.',
      );
    } finally {
      setWorkingLessonId(null);
    }
  }

  async function openManual(storagePath: string) {
    setError(null);

    try {
      const url = await getLmsMaterialUrl(storagePath);
      window.open(url, '_blank', 'noopener,noreferrer');
    } catch (manualError) {
      setError(manualError instanceof Error ? manualError.message : 'Unable to open manual.');
    }
  }

  if (loading) {
    return <LoadingState title="Loading course" description="Fetching modules and lessons." />;
  }

  if (!course) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error ? <Alert tone="error">{error}</Alert> : null}
        <EmptyState
          title="Course not available"
          description="This course is not available for your enrolled programme."
        />
        <Link
          to="/lms"
          className="mt-5 inline-flex rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to LMS
        </Link>
      </section>
    );
  }

  const totalLessons = flattenedLessons.length;
  const allLessonsComplete = isPaymentExempt || (totalLessons > 0 && completedLessonIds.size >= totalLessons);
  const overallPercent = totalLessons === 0 ? 0 : Math.round((completedLessonIds.size / totalLessons) * 100);

  return (
    <PageShell
      eyebrow="Course"
      title={course.title}
      description={course.description || 'Review modules, watch lessons, download manuals, and track completion.'}
      backLink={{ label: 'Back to LMS', to: '/lms' }}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}

        {isPaymentExempt ? (
          <Alert>
            Staff preview - you have full access to this course's content and quizzes. Lesson
            completion tracking applies to learners only.
          </Alert>
        ) : totalLessons > 0 ? (
          <Card>
            <Progress
              percent={overallPercent}
              label={`${completedLessonIds.size} of ${totalLessons} lessons complete`}
            />
          </Card>
        ) : null}

        <section className="flex flex-col gap-3 rounded border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700/60 dark:bg-slate-900/40 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-6 w-6 text-brand-700" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-slate-950 dark:text-white">Course forum</h2>
              <p className="text-sm text-slate-600 dark:text-slate-300">
                Ask questions and discuss this course with your classmates.
              </p>
            </div>
          </div>
          <Link
            to={`/lms/courses/${course.id}/forum`}
            className="inline-flex w-fit items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
          >
            Open forum
          </Link>
        </section>

        {course.modules.length === 0 ? (
          <EmptyState
            title="No modules yet"
            description="Modules will appear here once the course content is published."
          />
        ) : (
          <div className="grid gap-6 lg:grid-cols-[280px_1fr]">
            <LessonNavigator
              modules={course.modules}
              activeLessonId={activeLessonId}
              completedLessonIds={completedLessonIds}
              onSelect={selectLesson}
            />

            <div className="space-y-4">
              {!activeLesson ? (
                <EmptyState
                  title="No lessons yet"
                  description="Lessons will appear here once they are added to a module."
                />
              ) : (
                <article className="rounded border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-700/60 dark:bg-slate-900/40">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <h3 className="text-lg font-bold text-slate-950 dark:text-white">{activeLesson.title}</h3>
                      {activeLesson.content ? (
                        <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600 dark:text-slate-300">
                          {activeLesson.content}
                        </p>
                      ) : null}
                    </div>
                    {!isPaymentExempt ? (
                      <span
                        className={[
                          'inline-flex w-fit items-center gap-2 rounded px-3 py-2 text-xs font-semibold',
                          completedLessonIds.has(activeLesson.id)
                            ? 'bg-emerald-50 text-emerald-700'
                            : 'bg-slate-100 text-slate-600',
                        ].join(' ')}
                      >
                        <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                        {completedLessonIds.has(activeLesson.id) ? 'Complete' : 'In progress'}
                      </span>
                    ) : null}
                  </div>

                  {activeLesson.video_url ? (
                    <div className="mt-5 overflow-hidden rounded border border-slate-200 bg-slate-950">
                      <iframe
                        src={videoEmbedUrl(activeLesson.video_url)}
                        title={activeLesson.title}
                        className="aspect-video w-full"
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                    </div>
                  ) : null}

                  <div className="mt-5 flex flex-wrap gap-3">
                    {activeLesson.manual_storage_path ? (
                      <button
                        type="button"
                        onClick={() => openManual(activeLesson.manual_storage_path ?? '')}
                        className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                      >
                        <Download className="h-4 w-4" aria-hidden="true" />
                        {activeLesson.manual_file_name ?? 'Open manual'}
                      </button>
                    ) : null}
                    {!isPaymentExempt ? (
                      <button
                        type="button"
                        onClick={() => completeLesson(activeLesson.id)}
                        disabled={completedLessonIds.has(activeLesson.id) || workingLessonId === activeLesson.id}
                        className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        <PlayCircle className="h-4 w-4" aria-hidden="true" />
                        {completedLessonIds.has(activeLesson.id) ? 'Completed' : 'Mark Complete'}
                      </button>
                    ) : null}
                  </div>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-100 pt-4 dark:border-slate-800">
                    <button
                      type="button"
                      onClick={() =>
                        activeLessonIndex > 0 && selectLesson(flattenedLessons[activeLessonIndex - 1].id)
                      }
                      disabled={activeLessonIndex <= 0}
                      className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-40 dark:border-slate-700 dark:text-slate-200"
                    >
                      <ArrowLeft className="h-4 w-4" aria-hidden="true" />
                      Previous lesson
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        activeLessonIndex < flattenedLessons.length - 1 &&
                        selectLesson(flattenedLessons[activeLessonIndex + 1].id)
                      }
                      disabled={activeLessonIndex < 0 || activeLessonIndex >= flattenedLessons.length - 1}
                      className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-40"
                    >
                      Next lesson
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </article>
              )}
            </div>
          </div>
        )}

        {course.quizzes && course.quizzes.length > 0 ? (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700/60 dark:bg-slate-900/40">
            <h2 className="text-2xl font-bold text-slate-950 dark:text-white">Course Quizzes</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Quizzes unlock after all lessons in this course are marked complete.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {course.quizzes.map((quiz) => (
                <article key={quiz.id} className="rounded border border-slate-200 p-5 dark:border-slate-700/60">
                  <h3 className="text-lg font-bold text-slate-950 dark:text-white">{quiz.title}</h3>
                  <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
                    Pass mark: {quiz.pass_mark}% - {quiz.questions?.length ?? 0} question(s)
                  </p>
                  {allLessonsComplete ? (
                    <Link
                      to={`/lms/courses/${course.id}/quiz/${quiz.id}`}
                      className="mt-4 inline-flex rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                      Take Quiz
                    </Link>
                  ) : (
                    <p className="mt-4 rounded bg-amber-50 px-4 py-3 text-sm font-semibold text-amber-700">
                      Complete all lessons to unlock.
                    </p>
                  )}
                </article>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}

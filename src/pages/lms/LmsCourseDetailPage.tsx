import { CheckCircle2, Download, MessageCircle, PlayCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import {
  getLmsMaterialUrl,
  getStudentCourseDetail,
  markLessonComplete,
  videoEmbedUrl,
} from '../../services/lms.service';
import type { LmsCourseWithModules } from '../../types/lms';

export function LmsCourseDetailPage() {
  const { courseId } = useParams();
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
        <Alert>This course is not available for your enrolled programme.</Alert>
        <Link
          to="/lms"
          className="mt-5 inline-flex rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to LMS
        </Link>
      </section>
    );
  }

  const totalLessons = course.modules.flatMap((module) => module.lessons).length;
  const allLessonsComplete = totalLessons > 0 && completedLessonIds.size >= totalLessons;

  return (
    <PageShell
      eyebrow="Course"
      title={course.title}
      description={course.description || 'Review modules, watch lessons, download manuals, and track completion.'}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}

        <section className="flex flex-col gap-3 rounded border border-slate-200 bg-white p-5 shadow-soft sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-3">
            <MessageCircle className="h-6 w-6 text-brand-700" aria-hidden="true" />
            <div>
              <h2 className="text-lg font-bold text-slate-950">Course forum</h2>
              <p className="text-sm text-slate-600">Ask questions and discuss this course with your classmates.</p>
            </div>
          </div>
          <Link
            to={`/lms/courses/${course.id}/forum`}
            className="inline-flex w-fit items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
          >
            Open forum
          </Link>
        </section>

        {course.modules.length === 0 ? (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-slate-950">No modules yet</h2>
            <p className="mt-2 text-sm text-slate-600">
              Modules will appear here once the course content is published.
            </p>
          </section>
        ) : (
          course.modules.map((module) => (
            <section
              key={module.id}
              className="rounded border border-slate-200 bg-white p-6 shadow-soft"
            >
              <h2 className="text-2xl font-bold text-slate-950">{module.title}</h2>
              {module.description ? (
                <p className="mt-2 text-sm leading-6 text-slate-600">{module.description}</p>
              ) : null}

              <div className="mt-5 space-y-4">
                {module.lessons.length === 0 ? (
                  <Alert>No lessons have been added to this module.</Alert>
                ) : (
                  module.lessons.map((lesson) => {
                    const completed = completedLessonIds.has(lesson.id);

                    return (
                      <article key={lesson.id} className="rounded border border-slate-200 p-5">
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div>
                            <h3 className="text-lg font-bold text-slate-950">{lesson.title}</h3>
                            {lesson.content ? (
                              <p className="mt-2 whitespace-pre-line text-sm leading-6 text-slate-600">
                                {lesson.content}
                              </p>
                            ) : null}
                          </div>
                          <span
                            className={[
                              'inline-flex w-fit items-center gap-2 rounded px-3 py-2 text-xs font-semibold',
                              completed
                                ? 'bg-emerald-50 text-emerald-700'
                                : 'bg-slate-100 text-slate-600',
                            ].join(' ')}
                          >
                            <CheckCircle2 className="h-4 w-4" aria-hidden="true" />
                            {completed ? 'Complete' : 'In progress'}
                          </span>
                        </div>

                        {lesson.video_url ? (
                          <div className="mt-5 overflow-hidden rounded border border-slate-200 bg-slate-950">
                            <iframe
                              src={videoEmbedUrl(lesson.video_url)}
                              title={lesson.title}
                              className="aspect-video w-full"
                              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                              allowFullScreen
                            />
                          </div>
                        ) : null}

                        <div className="mt-5 flex flex-wrap gap-3">
                          {lesson.manual_storage_path ? (
                            <button
                              type="button"
                              onClick={() => openManual(lesson.manual_storage_path ?? '')}
                              className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                            >
                              <Download className="h-4 w-4" aria-hidden="true" />
                              {lesson.manual_file_name ?? 'Open manual'}
                            </button>
                          ) : null}
                          <button
                            type="button"
                            onClick={() => completeLesson(lesson.id)}
                            disabled={completed || workingLessonId === lesson.id}
                            className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            <PlayCircle className="h-4 w-4" aria-hidden="true" />
                            {completed ? 'Completed' : 'Mark Complete'}
                          </button>
                        </div>
                      </article>
                    );
                  })
                )}
              </div>
            </section>
          ))
        )}

        {course.quizzes && course.quizzes.length > 0 ? (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-2xl font-bold text-slate-950">Course Quizzes</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              Quizzes unlock after all lessons in this course are marked complete.
            </p>
            <div className="mt-5 grid gap-4 md:grid-cols-2">
              {course.quizzes.map((quiz) => (
                <article key={quiz.id} className="rounded border border-slate-200 p-5">
                  <h3 className="text-lg font-bold text-slate-950">{quiz.title}</h3>
                  <p className="mt-2 text-sm text-slate-600">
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

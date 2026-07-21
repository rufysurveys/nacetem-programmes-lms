import { BarChart3, MessageCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { getAssignedCourses } from '../../services/instructor.service';
import type { AssignedCourse } from '../../types/instructor';

export function InstructorCoursesPage() {
  const [courses, setCourses] = useState<AssignedCourse[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    getAssignedCourses()
      .then((result) => mounted && setCourses(result))
      .catch((loadError) => mounted && setError(loadError instanceof Error ? loadError.message : 'Unable to load your assigned courses.'))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <LoadingState title="Loading your courses" description="Fetching courses assigned to you." />;
  }

  return (
    <PageShell
      eyebrow="Instructor"
      title="Your assigned courses"
      description="Open a course's forum to answer questions and moderate discussions."
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {error ? null : courses.length === 0 ? (
          <section className="rounded border border-slate-200 bg-white p-6 text-center shadow-soft dark:border-slate-700 dark:bg-slate-900">
            <MessageCircle className="mx-auto h-8 w-8 text-brand-700" aria-hidden="true" />
            <h2 className="mt-3 text-xl font-bold text-slate-950 dark:text-white">No courses assigned yet</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              An administrator has not assigned you to any course yet. Once assigned, courses will
              appear here with a link to their forum.
            </p>
          </section>
        ) : (
          <div className="grid gap-5 lg:grid-cols-2">
            {courses.map((course) => (
              <article
                key={course.id}
                className="rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-700 dark:bg-slate-900"
              >
                {course.programme_title ? (
                  <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">
                    {course.programme_title}
                  </p>
                ) : null}
                <h2 className="mt-2 text-xl font-bold text-slate-950 dark:text-white">{course.title}</h2>
                <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
                  {course.description || 'No description provided for this course.'}
                </p>
                {!course.is_published ? (
                  <p className="mt-3 inline-flex rounded bg-amber-50 px-3 py-1 text-xs font-semibold text-amber-700">
                    Unpublished course
                  </p>
                ) : null}
                <div className="mt-5 flex flex-wrap gap-3">
                  <Link
                    to={`/lms/courses/${course.id}/forum`}
                    className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                  >
                    <MessageCircle className="h-4 w-4" aria-hidden="true" />
                    Open forum
                  </Link>
                  <Link
                    to={`/lms/courses/${course.id}/progress`}
                    className="inline-flex items-center gap-2 rounded border border-brand-200 bg-white px-4 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-50 dark:border-emerald-300/20 dark:bg-white/[0.04] dark:text-emerald-200 dark:hover:bg-emerald-400/10"
                  >
                    <BarChart3 className="h-4 w-4" aria-hidden="true" />
                    View student progress
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

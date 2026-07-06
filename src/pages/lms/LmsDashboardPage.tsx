import { BookOpenCheck, PlayCircle } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { getStudentCourses } from '../../services/lms.service';
import type { LmsCourseProgress } from '../../types/lms';

function progressPercent(course: LmsCourseProgress) {
  if (course.total_lessons === 0) {
    return 0;
  }

  return Math.round((course.completed_lessons / course.total_lessons) * 100);
}

function LmsAccessLiner() {
  return (
    <footer className="w-full bg-[#FBBF24] px-4 py-3 text-center text-sm font-extrabold uppercase tracking-wide text-[#0F172A] shadow-[0_-12px_30px_rgba(15,23,42,0.18)] dark:bg-[#2DD4BF] dark:text-[#0F172A] sm:text-base">
      Secure LMS access after verified tuition payment
    </footer>
  );
}

export function LmsDashboardPage() {
  const [courses, setCourses] = useState<LmsCourseProgress[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadCourses() {
      setLoading(true);
      setError(null);

      try {
        const result = await getStudentCourses();

        if (mounted) {
          setCourses(result);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load courses.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCourses();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return (
      <>
        <LoadingState title="Loading LMS" description="Fetching your enrolled courses." />
        <LmsAccessLiner />
      </>
    );
  }

  return (
    <>
      <PageShell
        eyebrow="LMS"
        title="Student LMS dashboard"
        description="Access courses attached to your enrolled programme and continue your lessons."
      >
        <div className="space-y-6">
          {error ? <Alert tone="error">{error}</Alert> : null}

          <div className="flex flex-wrap gap-3">
            <Link
              to="/lms/certificates"
              className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Certificates
            </Link>
            <Link
              to="/certificates/verify"
              className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Verify Certificate
            </Link>
          </div>

          {courses.length === 0 ? (
            <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
              <h2 className="text-xl font-bold text-slate-950">No courses available yet</h2>
              <p className="mt-2 text-sm leading-6 text-slate-600">
                Courses will appear here after your enrollment is active and an administrator
                publishes LMS courses for your programme.
              </p>
            </section>
          ) : (
            <div className="grid gap-5 lg:grid-cols-3">
              {courses.map((course) => {
                const percent = progressPercent(course);

                return (
                  <article
                    key={course.id}
                    className="rounded border border-slate-200 bg-white p-6 shadow-soft"
                  >
                    <BookOpenCheck className="h-7 w-7 text-brand-700" aria-hidden="true" />
                    <p className="mt-4 text-xs font-semibold uppercase tracking-wide text-accent-600">
                      {course.programme_title}
                    </p>
                    <h2 className="mt-2 text-xl font-bold text-slate-950">{course.title}</h2>
                    <p className="mt-3 line-clamp-3 text-sm leading-6 text-slate-600">
                      {course.description || 'Course materials and lessons are available inside.'}
                    </p>

                    <div className="mt-5">
                      <div className="flex items-center justify-between text-xs font-semibold text-slate-500">
                        <span>
                          {course.completed_lessons} of {course.total_lessons} lessons complete
                        </span>
                        <span>{percent}%</span>
                      </div>
                      <div className="mt-2 h-2 overflow-hidden rounded bg-slate-100">
                        <div
                          className="h-full rounded bg-brand-700"
                          style={{ width: `${percent}%` }}
                        />
                      </div>
                    </div>

                    <Link
                      to={`/lms/courses/${course.id}`}
                      className="mt-6 inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                      <PlayCircle className="h-4 w-4" aria-hidden="true" />
                      Open Course
                    </Link>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </PageShell>
      <LmsAccessLiner />
    </>
  );
}

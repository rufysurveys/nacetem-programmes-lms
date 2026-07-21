import { UsersRound } from 'lucide-react';
import { useEffect, useState } from 'react';
import { useParams } from 'react-router-dom';
import { CourseStudentProgressTable } from '../../components/lms/CourseStudentProgressTable';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { isInstructorRole } from '../../lib/auth/roles';
import { isAssignedToCourse } from '../../services/instructor.service';
import { getCourseStudentProgress, getLmsCourseSummary } from '../../services/lms.service';
import type { LmsCourseStudentProgress } from '../../types/lms';

export function CourseProgressPage() {
  const { courseId } = useParams();
  const { profile } = useAuth();
  const instructor = isInstructorRole(profile?.role);
  const [students, setStudents] = useState<LmsCourseStudentProgress[]>([]);
  const [courseTitle, setCourseTitle] = useState('Course');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId) {
      setError('Course ID is missing.');
      setLoading(false);
      return;
    }

    let mounted = true;

    async function loadProgress() {
      if (instructor && !(await isAssignedToCourse(courseId!))) {
        throw new Error('You are not assigned to this course.');
      }

      const [progress, course] = await Promise.all([
        getCourseStudentProgress(courseId!),
        getLmsCourseSummary(courseId!),
      ]);

      if (!course) {
        throw new Error('This course is not available for your account.');
      }

      return { progress, courseTitle: course.title };
    }

    setLoading(true);
    setError(null);
    loadProgress()
      .then((result) => {
        if (mounted) {
          setStudents(result.progress);
          setCourseTitle(result.courseTitle);
        }
      })
      .catch((loadError) => {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load student progress.');
        }
      })
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [courseId, instructor]);

  if (loading) {
    return <LoadingState title="Loading student progress" description="Calculating course completion and assessment status." />;
  }

  return (
    <PageShell
      eyebrow={instructor ? 'Instructor' : 'LMS administration'}
      title={`${courseTitle} student progress`}
      description="Review lesson completion, quiz outcomes, certificate status, and recent activity for this course."
      backLink={{
        label: instructor ? 'Back to assigned courses' : 'Back to LMS administration',
        to: instructor ? '/instructor' : '/admin/lms',
      }}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {!error && students.length === 0 ? (
          <section className="rounded-xl border border-slate-200 bg-white p-8 text-center shadow-soft dark:border-white/10 dark:bg-slate-900/60">
            <UsersRound className="mx-auto h-9 w-9 text-brand-700 dark:text-emerald-300" aria-hidden="true" />
            <h2 className="mt-4 text-xl font-bold text-slate-950 dark:text-white">No active students</h2>
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-300">
              This course currently has no active, LMS-enabled enrolments.
            </p>
          </section>
        ) : null}

        {!error && students.length > 0 ? <CourseStudentProgressTable students={students} /> : null}
      </div>
    </PageShell>
  );
}

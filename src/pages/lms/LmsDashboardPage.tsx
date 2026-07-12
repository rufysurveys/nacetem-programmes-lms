import {
  Activity,
  Award,
  BookOpen,
  Clock,
  Compass,
  FileEdit,
  Layers,
  Megaphone,
  Settings2,
  Sparkles,
  Users,
} from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { Progress } from '../../components/ui/Progress';
import { Card } from '../../components/ui/Card';
import { CourseCard } from '../../components/lms/CourseCard';
import { useAuth } from '../../hooks/useAuth';
import { useLmsAccess } from '../../hooks/useLmsAccess';
import { getProgrammeImageUrl } from '../../lib/utils/programmeImages';
import {
  getAdminLmsCourses,
  getAdminLmsOverview,
  getRecentLmsActivity,
  getStudentCertificates,
  getStudentCourses,
} from '../../services/lms.service';
import type {
  LmsAdminCourse,
  LmsAdminOverview,
  LmsCourseProgress,
  LmsRecentActivityItem,
} from '../../types/lms';

function progressPercent(course: LmsCourseProgress) {
  if (course.total_lessons === 0) {
    return 0;
  }

  return Math.round((course.completed_lessons / course.total_lessons) * 100);
}

function firstName(fullName?: string | null) {
  if (!fullName) {
    return null;
  }

  return fullName.trim().split(/\s+/)[0] ?? null;
}

function StatTile({
  icon: Icon,
  label,
  value,
}: {
  icon: typeof Users;
  label: string;
  value: string | number;
}) {
  return (
    <Card className="flex items-center gap-4">
      <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div>
        <p className="text-2xl font-bold text-slate-950 dark:text-white">{value}</p>
        <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
          {label}
        </p>
      </div>
    </Card>
  );
}

function ActivityLine({ item }: { item: LmsRecentActivityItem }) {
  const label =
    item.type === 'lesson_completed'
      ? `Completed lesson - ${item.lessonTitle}`
      : `${item.passed ? 'Passed' : 'Attempted'} quiz - ${item.quizTitle}`;

  return (
    <li className="flex items-start gap-3 py-2 text-sm">
      <Activity className="mt-0.5 h-4 w-4 shrink-0 text-brand-700" aria-hidden="true" />
      <div>
        <p className="font-medium text-slate-800 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {new Date(item.occurredAt).toLocaleString()}
        </p>
      </div>
    </li>
  );
}

function StudentLmsDashboard({ hasCompleteLmsAccess }: { hasCompleteLmsAccess: boolean }) {
  const { profile } = useAuth();
  const [courses, setCourses] = useState<LmsCourseProgress[]>([]);
  const [certificateCount, setCertificateCount] = useState(0);
  const [activity, setActivity] = useState<LmsRecentActivityItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [courseResult, certificates, activityResult] = await Promise.all([
          getStudentCourses(),
          getStudentCertificates(),
          getRecentLmsActivity(5),
        ]);

        if (mounted) {
          setCourses(courseResult);
          setCertificateCount(certificates.length);
          setActivity(activityResult);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load your LMS dashboard.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <LoadingState title="Loading LMS" description="Fetching your enrolled courses." />;
  }

  if (error) {
    return (
      <>
        <PageShell eyebrow="LMS" title="Student LMS dashboard" description="We could not load your dashboard.">
          <Alert tone="error">{error}</Alert>
        </PageShell>
        <footer className="w-full bg-[#FBBF24] px-4 py-3 text-center text-sm font-extrabold uppercase tracking-wide text-[#0F172A] shadow-[0_-12px_30px_rgba(15,23,42,0.18)] dark:bg-[#2DD4BF] dark:text-[#0F172A] sm:text-base">
          Secure LMS access after verified tuition payment
        </footer>
      </>
    );
  }

  const totalLessons = courses.reduce((sum, course) => sum + course.total_lessons, 0);
  const completedLessons = courses.reduce((sum, course) => sum + course.completed_lessons, 0);
  const overallPercent = totalLessons === 0 ? 0 : Math.round((completedLessons / totalLessons) * 100);
  const completedCourses = courses.filter(
    (course) => course.total_lessons > 0 && course.completed_lessons >= course.total_lessons,
  );
  const inProgressCourses = courses.filter(
    (course) => course.completed_lessons > 0 && course.completed_lessons < course.total_lessons,
  );
  const mostRecentlyActiveCourse = [...inProgressCourses].sort((a, b) => {
    if (!a.last_activity_at) {
      return 1;
    }

    if (!b.last_activity_at) {
      return -1;
    }

    return new Date(b.last_activity_at).getTime() - new Date(a.last_activity_at).getTime();
  })[0];
  const continueLearningCourse =
    mostRecentlyActiveCourse ??
    courses.find((course) => course.completed_lessons === 0 && course.total_lessons > 0) ??
    null;

  return (
    <>
      <PageShell
        eyebrow="LMS"
        title={firstName(profile?.full_name) ? `Welcome back, ${firstName(profile?.full_name)}` : 'Student LMS dashboard'}
        description="Continue your lessons, track progress, and stay on top of your enrolled courses."
      >
        <div className="space-y-8">
          <div className="flex flex-wrap gap-3">
            <Link
              to="/lms/certificates"
              className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              View Certificates
            </Link>
            <Link
              to="/certificates/verify"
              className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              Verify Certificate
            </Link>
          </div>

          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <StatTile icon={BookOpen} label="Enrolled courses" value={courses.length} />
            <StatTile icon={Award} label="Completed courses" value={completedCourses.length} />
            <StatTile icon={Sparkles} label="Certificates earned" value={certificateCount} />
            <StatTile icon={Activity} label="Overall progress" value={`${overallPercent}%`} />
          </div>

          {continueLearningCourse ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-slate-950 dark:text-white">Continue learning</h2>
              <div className="max-w-md">
                <CourseCard
                  title={continueLearningCourse.title}
                  category={continueLearningCourse.programme_title}
                  description={continueLearningCourse.description}
                  imageUrl={continueLearningCourse.programme_hero_image_url}
                  imageAlt={continueLearningCourse.programme_title}
                  moduleCount={continueLearningCourse.module_count}
                  lessonCount={continueLearningCourse.total_lessons}
                  progressPercent={progressPercent(continueLearningCourse)}
                  actionLabel="Continue"
                  actionHref={`/lms/courses/${continueLearningCourse.id}`}
                  forumHref={`/lms/courses/${continueLearningCourse.id}/forum`}
                />
              </div>
            </section>
          ) : null}

          <section>
            <h2 className="mb-3 text-lg font-bold text-slate-950 dark:text-white">My courses</h2>
            {courses.length === 0 ? (
              hasCompleteLmsAccess ? (
                <EmptyState
                  icon={BookOpen}
                  title="No courses available yet"
                  description="Courses will appear here after an administrator publishes LMS courses for your programme."
                />
              ) : (
                <EmptyState
                  icon={BookOpen}
                  title="LMS access is not yet active"
                  description="Your account does not currently have an active, payment-verified enrolment. Contact an administrator if you believe this is an error."
                />
              )
            ) : (
              <div className="grid gap-5 lg:grid-cols-3">
                {courses.map((course) => (
                  <CourseCard
                    key={course.id}
                    title={course.title}
                    category={course.programme_title}
                    description={course.description}
                    imageUrl={course.programme_hero_image_url}
                    imageAlt={course.programme_title}
                    moduleCount={course.module_count}
                    lessonCount={course.total_lessons}
                    progressPercent={progressPercent(course)}
                    actionLabel="Continue"
                    actionHref={`/lms/courses/${course.id}`}
                    forumHref={`/lms/courses/${course.id}/forum`}
                  />
                ))}
              </div>
            )}
          </section>

          {courses.length > 0 ? (
            <section>
              <h2 className="mb-3 text-lg font-bold text-slate-950 dark:text-white">Progress overview</h2>
              <Card>
                <Progress percent={overallPercent} label={`${completedLessons} of ${totalLessons} lessons complete`} />
              </Card>
            </section>
          ) : null}

          <div className="grid gap-6 lg:grid-cols-2">
            <section>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white">
                <Clock className="h-5 w-5 text-brand-700" aria-hidden="true" />
                Upcoming
              </h2>
              {continueLearningCourse ? (
                <Card>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Next up in <span className="font-semibold">{continueLearningCourse.title}</span> -
                    continue where you left off.
                  </p>
                </Card>
              ) : (
                <EmptyState
                  icon={Clock}
                  title="Nothing upcoming"
                  description="Upcoming lessons and deadlines will appear here once you start a course."
                />
              )}
            </section>

            <section>
              <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white">
                <Megaphone className="h-5 w-5 text-brand-700" aria-hidden="true" />
                Announcements
              </h2>
              <EmptyState
                icon={Megaphone}
                title="No announcements yet"
                description="Course and programme announcements will appear here."
              />
            </section>
          </div>

          <section>
            <h2 className="mb-3 flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white">
              <Activity className="h-5 w-5 text-brand-700" aria-hidden="true" />
              Recent activity
            </h2>
            {activity.length === 0 ? (
              <EmptyState
                icon={Activity}
                title="No activity yet"
                description="Completed lessons and quiz attempts will appear here."
              />
            ) : (
              <Card>
                <ul className="divide-y divide-slate-100 dark:divide-slate-800">
                  {activity.map((item) => (
                    <ActivityLine key={`${item.type}-${item.id}`} item={item} />
                  ))}
                </ul>
              </Card>
            )}
          </section>

          <section>
            <Card className="flex flex-col items-start gap-3 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <Compass className="h-6 w-6 text-brand-700" aria-hidden="true" />
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white">Browse courses</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-300">
                    Explore other NACETEM programmes you could apply to.
                  </p>
                </div>
              </div>
              <Link
                to="/programmes"
                className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
              >
                View programmes
              </Link>
            </Card>
          </section>
        </div>
      </PageShell>
      {hasCompleteLmsAccess ? (
        <footer className="w-full bg-emerald-600 px-4 py-3 text-center text-sm font-extrabold uppercase tracking-wide text-white shadow-[0_-12px_30px_rgba(15,23,42,0.18)] dark:bg-emerald-500 sm:text-base">
          Your LMS access is active - tuition payment verified
        </footer>
      ) : (
        <footer className="w-full bg-[#FBBF24] px-4 py-3 text-center text-sm font-extrabold uppercase tracking-wide text-[#0F172A] shadow-[0_-12px_30px_rgba(15,23,42,0.18)] dark:bg-[#2DD4BF] dark:text-[#0F172A] sm:text-base">
          Secure LMS access after verified tuition payment
        </footer>
      )}
    </>
  );
}

function AdminLmsDashboard() {
  const { profile } = useAuth();
  const [courses, setCourses] = useState<LmsAdminCourse[]>([]);
  const [overview, setOverview] = useState<LmsAdminOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function load() {
      setLoading(true);
      setError(null);

      try {
        const [courseResult, overviewResult] = await Promise.all([
          getAdminLmsCourses(),
          getAdminLmsOverview(profile?.role),
        ]);

        if (mounted) {
          setCourses(courseResult);
          setOverview(overviewResult);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load the LMS overview.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    load();

    return () => {
      mounted = false;
    };
  }, [profile?.role]);

  if (loading) {
    return <LoadingState title="Loading LMS overview" description="Fetching course and enrolment data." />;
  }

  if (error) {
    return (
      <PageShell eyebrow="LMS" title="LMS overview" description="We could not load the LMS overview.">
        <Alert tone="error">{error}</Alert>
      </PageShell>
    );
  }

  const recentCourses = [...courses]
    .sort((a, b) => new Date(b.updated_at).getTime() - new Date(a.updated_at).getTime())
    .slice(0, 6);
  const draftCourses = courses.filter((course) => !course.is_published);
  const needsAttention = courses.filter(
    (course) => course.modules.length === 0 || course.modules.some((module) => module.lessons.length === 0),
  );

  return (
    <PageShell
      eyebrow="LMS"
      title={`Welcome back, ${firstName(profile?.full_name) ?? 'Administrator'}`}
      description="Full LMS access - no tuition payment applies to your account. Manage courses and review enrolment activity below."
    >
      <div className="space-y-8">
        {overview ? (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
            <StatTile icon={BookOpen} label="Total courses" value={overview.totalCourses} />
            <StatTile icon={Layers} label="Published" value={overview.publishedCourses} />
            <StatTile icon={FileEdit} label="Draft" value={overview.draftCourses} />
            <StatTile
              icon={Users}
              label="Active enrolments"
              value={overview.activeEnrollments ?? 'Finance/super admin only'}
            />
            <StatTile icon={Award} label="Certificates issued" value={overview.certificatesIssued} />
          </div>
        ) : null}

        <section>
          <Card>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-bold text-slate-950 dark:text-white">Quick actions</h2>
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-300">
                  Manage courses, review certificates, or open the full admin dashboard.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/admin/lms"
                  className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                >
                  <Settings2 className="h-4 w-4" aria-hidden="true" />
                  Manage LMS courses
                </Link>
                <Link
                  to="/admin/certificates"
                  className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  View certificates
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  Admin dashboard
                </Link>
              </div>
            </div>
          </Card>
        </section>

        <section>
          <h2 className="mb-3 text-lg font-bold text-slate-950 dark:text-white">Course management overview</h2>
          {courses.length === 0 ? (
            <EmptyState
              icon={BookOpen}
              title="No courses created yet"
              description="Use Manage LMS courses to create your first course, module, and lesson."
            />
          ) : (
            <div className="grid gap-5 lg:grid-cols-3">
              {recentCourses.map((course) => (
                <CourseCard
                  key={course.id}
                  title={course.title}
                  category={course.programme?.title}
                  description={course.description}
                  imageUrl={
                    course.programme?.slug
                      ? getProgrammeImageUrl({
                          slug: course.programme.slug,
                          hero_image_url: course.programme.hero_image_url ?? null,
                        })
                      : course.programme?.hero_image_url
                  }
                  imageAlt={course.programme?.title}
                  moduleCount={course.modules.length}
                  lessonCount={course.modules.flatMap((module) => module.lessons).length}
                  isPublished={course.is_published}
                  isTemporaryContent={course.content_status === 'temporary'}
                  actionLabel="Manage"
                  actionHref="/admin/lms"
                />
              ))}
            </div>
          )}
        </section>

        {draftCourses.length > 0 || needsAttention.length > 0 ? (
          <section>
            <h2 className="mb-3 text-lg font-bold text-slate-950 dark:text-white">Content requiring attention</h2>
            <Card>
              <ul className="space-y-2 text-sm text-slate-700 dark:text-slate-200">
                {draftCourses.map((course) => (
                  <li key={`draft-${course.id}`} className="flex items-center gap-2">
                    <FileEdit className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                    <span>
                      <span className="font-semibold">{course.title}</span> is still a draft.
                    </span>
                  </li>
                ))}
                {needsAttention
                  .filter((course) => course.is_published)
                  .map((course) => (
                    <li key={`attention-${course.id}`} className="flex items-center gap-2">
                      <FileEdit className="h-4 w-4 shrink-0 text-amber-600" aria-hidden="true" />
                      <span>
                        <span className="font-semibold">{course.title}</span> is published but missing modules or
                        lessons.
                      </span>
                    </li>
                  ))}
              </ul>
            </Card>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}

export function LmsDashboardPage() {
  const { isPaymentExempt, hasCompleteLmsAccess, loading: accessLoading } = useLmsAccess();

  if (accessLoading) {
    return <LoadingState title="Loading LMS" description="Checking your access." />;
  }

  if (isPaymentExempt) {
    return <AdminLmsDashboard />;
  }

  return <StudentLmsDashboard hasCompleteLmsAccess={hasCompleteLmsAccess} />;
}

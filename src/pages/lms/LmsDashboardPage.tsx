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
  ShieldCheck,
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
    <Card className="relative flex h-40 flex-col justify-between overflow-hidden rounded-xl border-slate-200/70 bg-white p-6 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] transition duration-200 hover:-translate-y-0.5 hover:border-emerald-600/30 hover:shadow-[0_18px_48px_rgba(5,150,105,0.14)] dark:border-white/[0.05] dark:bg-[radial-gradient(circle_at_18%_0%,rgba(16,185,129,0.18),transparent_36%),linear-gradient(145deg,rgba(22,31,48,0.98),rgba(11,15,25,0.96))] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_24px_70px_rgba(0,0,0,0.28)] dark:hover:border-[#10B981]/40 dark:hover:shadow-[0_24px_70px_rgba(16,185,129,0.18)]">
      <span className="absolute inset-x-6 top-0 h-px bg-gradient-to-r from-transparent via-emerald-600/25 to-transparent dark:via-[#10B981]/35" aria-hidden="true" />
      <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 text-emerald-700 shadow-[inset_0_1px_0_rgba(255,255,255,0.7)] dark:border-white/[0.06] dark:bg-white/[0.04] dark:text-[#10B981] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)]">
        <Icon className="h-5 w-5" aria-hidden="true" />
      </span>
      <div className="min-w-0 space-y-2">
        <p
          className={[
            'break-words font-black text-emerald-700 dark:text-[#10B981]',
            typeof value === 'string'
              ? 'text-sm leading-snug'
              : 'text-5xl leading-none tracking-tight',
          ].join(' ')}
        >
          {value}
        </p>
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
      <Activity className="mt-0.5 h-4 w-4 shrink-0 text-emerald-700 dark:text-[#10B981]" aria-hidden="true" />
      <div>
        <p className="font-medium text-slate-800 dark:text-slate-100">{label}</p>
        <p className="text-xs text-slate-500 dark:text-slate-400">
          {new Date(item.occurredAt).toLocaleString()}
        </p>
      </div>
    </li>
  );
}

function AccessStatusBanner({ children }: { children: string }) {
  return (
    <div className="mx-auto mb-8 flex max-w-7xl items-center justify-center gap-3 rounded-xl border border-emerald-200 bg-emerald-50 px-6 py-4 text-emerald-800 shadow-sm transition-all duration-300 hover:scale-[1.01] dark:border-emerald-500/30 dark:bg-[#10B981]/10 dark:text-emerald-400 dark:shadow-none dark:backdrop-blur-md">
      <ShieldCheck className="h-5 w-5 shrink-0" aria-hidden="true" />
      <p className="text-center text-sm font-bold uppercase tracking-widest">{children}</p>
    </div>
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
        <AccessStatusBanner>Secure LMS access after verified tuition payment</AccessStatusBanner>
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
        eyebrowClassName="inline-block rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-orange-400"
        title={firstName(profile?.full_name) ? `Welcome back, ${firstName(profile?.full_name)}` : 'Student LMS dashboard'}
        description="Continue your lessons, track progress, and stay on top of your enrolled courses."
      >
        <div className="space-y-8">
          <div className="flex flex-wrap gap-4">
            <Link
              to="/lms/certificates"
              className="rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200/80 transition hover:bg-emerald-100 hover:ring-emerald-600/30 dark:bg-[#10B981]/10 dark:text-[#10B981] dark:ring-[#10B981]/20 dark:hover:bg-[#10B981]/15 dark:hover:ring-[#10B981]/40"
            >
              View Certificates
            </Link>
            <Link
              to="/certificates/verify"
              className="rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200/80 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-600/30 dark:bg-white/[0.04] dark:text-slate-200 dark:ring-white/[0.06] dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981] dark:hover:ring-[#10B981]/30"
            >
              Verify Certificate
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
            <StatTile icon={BookOpen} label="Enrolled courses" value={courses.length} />
            <StatTile icon={Award} label="Completed courses" value={completedCourses.length} />
            <StatTile icon={Sparkles} label="Certificates earned" value={certificateCount} />
            <StatTile icon={Activity} label="Overall progress" value={`${overallPercent}%`} />
          </div>

          {continueLearningCourse ? (
            <section>
              <h2 className="mb-4 text-lg font-bold text-slate-950 dark:text-white">Continue learning</h2>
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
            <h2 className="mb-4 text-lg font-bold text-slate-950 dark:text-white">My courses</h2>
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
              <div className="grid gap-6 lg:grid-cols-3">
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
              <h2 className="mb-4 text-lg font-bold text-slate-950 dark:text-white">Progress overview</h2>
              <Card>
                <Progress percent={overallPercent} label={`${completedLessons} of ${totalLessons} lessons complete`} />
              </Card>
            </section>
          ) : null}

          <div className="grid gap-8 lg:grid-cols-2">
            <section>
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white">
                <Clock className="h-5 w-5 text-emerald-700 dark:text-[#10B981]" aria-hidden="true" />
                Upcoming
              </h2>
              {continueLearningCourse ? (
                <Card>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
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
              <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white">
                <Megaphone className="h-5 w-5 text-emerald-700 dark:text-[#10B981]" aria-hidden="true" />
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
            <h2 className="mb-4 flex items-center gap-2 text-lg font-bold text-slate-950 dark:text-white">
              <Activity className="h-5 w-5 text-emerald-700 dark:text-[#10B981]" aria-hidden="true" />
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
                <ul className="divide-y divide-slate-100 dark:divide-white/[0.05]">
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
                <Compass className="h-6 w-6 text-emerald-700 dark:text-[#10B981]" aria-hidden="true" />
                <div>
                  <h2 className="text-lg font-bold text-slate-950 dark:text-white">Browse courses</h2>
                  <p className="text-sm text-slate-600 dark:text-slate-400">
                    Explore other NACETEM programmes you could apply to.
                  </p>
                </div>
              </div>
              <Link
                to="/programmes"
                className="inline-flex items-center gap-2 rounded-full bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700 ring-1 ring-emerald-200/80 transition hover:bg-emerald-100 hover:ring-emerald-600/30 dark:bg-[#10B981]/10 dark:text-[#10B981] dark:ring-[#10B981]/20 dark:hover:bg-[#10B981]/15 dark:hover:ring-[#10B981]/40"
              >
                View programmes
              </Link>
            </Card>
          </section>
        </div>
      </PageShell>
      {hasCompleteLmsAccess ? (
        <AccessStatusBanner>Your LMS access is active - tuition payment verified</AccessStatusBanner>
      ) : (
        <AccessStatusBanner>Secure LMS access after verified tuition payment</AccessStatusBanner>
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
      eyebrowClassName="inline-block rounded-full border border-orange-500/30 bg-orange-500/10 px-4 py-1.5 text-xs font-bold uppercase tracking-widest text-orange-400"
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
                <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                  Manage courses, review certificates, or open the full admin dashboard.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <Link
                  to="/admin/lms"
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-600 dark:bg-[#10B981] dark:text-[#0B0F19] dark:shadow-[0_16px_42px_rgba(16,185,129,0.18)] dark:hover:bg-[#00E676]"
                >
                  <Settings2 className="h-4 w-4" aria-hidden="true" />
                  Manage LMS courses
                </Link>
                <Link
                  to="/admin/certificates"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200/80 transition hover:bg-emerald-50 hover:text-emerald-700 dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  View certificates
                </Link>
                <Link
                  to="/admin"
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 ring-1 ring-slate-200/80 transition hover:bg-emerald-50 hover:text-emerald-700 dark:bg-white/[0.06] dark:text-slate-200 dark:ring-white/10 dark:hover:bg-white/10 dark:hover:text-white"
                >
                  Admin dashboard
                </Link>
              </div>
            </div>
          </Card>
        </section>

        <section>
          <h2 className="mb-4 text-lg font-bold text-slate-950 dark:text-white">Course management overview</h2>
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
            <h2 className="mb-4 text-lg font-bold text-slate-950 dark:text-white">Content requiring attention</h2>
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

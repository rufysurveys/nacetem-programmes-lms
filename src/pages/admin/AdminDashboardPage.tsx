import { Award, BarChart3, BookOpen, CreditCard, FileEdit, FileText, LayoutDashboard, Layers, Megaphone, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { useAuth } from '../../hooks/useAuth';
import { isAdmissionsReviewerRole, isFinanceRole } from '../../lib/auth/roles';
import { getAdminLmsOverview } from '../../services/lms.service';
import type { LmsAdminOverview } from '../../types/lms';

const futureModules = [
  'Application workflow',
  'Enrollment records',
  'User roles',
  'Certificate automation',
  'Audit reports',
];

type AdminAction = {
  label: string;
  to: string;
  variant?: 'primary' | 'secondary';
};

type AdminModuleCardProps = {
  title: string;
  description: string;
  icon: LucideIcon;
  iconClass: string;
  actions: AdminAction[];
};

function actionClass(variant: AdminAction['variant']) {
  if (variant === 'secondary') {
    return 'inline-flex h-10 items-center justify-center rounded-lg border border-gray-600 px-4 py-2 text-sm font-semibold text-black transition-all hover:bg-gray-100 hover:text-black focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:text-black dark:hover:bg-gray-100 dark:hover:text-black dark:focus:ring-offset-slate-950';
  }

  return 'inline-flex h-10 items-center justify-center rounded-lg bg-emerald-500 px-4 py-2 text-sm font-bold text-gray-900 shadow-sm transition-all hover:-translate-y-0.5 hover:bg-emerald-400 hover:shadow-[0_14px_28px_rgba(16,185,129,0.2)] focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-950';
}

function AdminModuleCard({
  title,
  description,
  icon: Icon,
  iconClass,
  actions,
}: AdminModuleCardProps) {
  return (
    <article
      className="flex h-full min-h-[240px] flex-col justify-between rounded-xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.08)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[0_18px_45px_rgba(15,23,42,0.12)] dark:bg-[#161F30]/95 dark:shadow-[0_24px_70px_rgba(0,0,0,0.24)]"
    >
      <div className="flex items-start gap-4">
        <div
          className={[
            'flex shrink-0 items-center justify-center rounded-lg border border-emerald-100 bg-emerald-50 p-3 transition-colors duration-300 dark:border-gray-700 dark:bg-gray-800',
            iconClass,
          ].join(' ')}
        >
          <Icon className="h-7 w-7" aria-hidden />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold tracking-tight text-[#1F2937] dark:text-white">
            {title}
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            {description}
          </p>
        </div>
      </div>

      <div className="mt-auto flex flex-wrap justify-end gap-3 pt-6">
        {actions.map((action) => (
          <Link key={action.to} to={action.to} className={actionClass(action.variant)}>
            {action.label}
          </Link>
        ))}
      </div>
    </article>
  );
}

function LmsOverviewStrip() {
  const { profile } = useAuth();
  const [overview, setOverview] = useState<LmsAdminOverview | null>(null);

  useEffect(() => {
    let mounted = true;

    getAdminLmsOverview(profile?.role)
      .then((result) => {
        if (mounted) {
          setOverview(result);
        }
      })
      .catch(() => {
        if (mounted) {
          setOverview(null);
        }
      });

    return () => {
      mounted = false;
    };
  }, [profile?.role]);

  if (!overview) {
    return null;
  }

  const tiles: Array<{ icon: LucideIcon; label: string; value: number | string }> = [
    { icon: BookOpen, label: 'LMS courses', value: overview.totalCourses },
    { icon: Layers, label: 'Published', value: overview.publishedCourses },
    { icon: FileEdit, label: 'Draft', value: overview.draftCourses },
    { icon: Users, label: 'Active enrolments', value: overview.activeEnrollments ?? 'Finance/super admin only' },
    { icon: Award, label: 'Certificates issued', value: overview.certificatesIssued },
  ];

  return (
    <section className="mb-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {tiles.map((tile) => (
        <article
          key={tile.label}
          className="flex items-center gap-3 rounded-xl bg-white p-4 shadow-[0_8px_24px_rgba(15,23,42,0.07)] transition-[background-color,color,box-shadow] duration-300 dark:bg-[#161F30]/95 dark:shadow-[0_18px_50px_rgba(0,0,0,0.22)]"
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 transition-colors duration-300 dark:bg-emerald-400/10 dark:text-emerald-300">
            <tile.icon className="h-5 w-5" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p
              className={[
                'break-words font-bold text-slate-950 transition-colors duration-300 dark:text-white',
                typeof tile.value === 'string' ? 'text-sm leading-snug' : 'text-xl leading-tight',
              ].join(' ')}
            >
              {tile.value}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 transition-colors duration-300 dark:text-slate-400">
              {tile.label}
            </p>
          </div>
        </article>
      ))}
    </section>
  );
}

export function AdminDashboardPage() {
  const { profile } = useAuth();
  const activeModules = [
    {
      title: 'Programme CMS',
      description: 'Manage programme landing page content, fees, FAQs, hero images, and publishing.',
      icon: LayoutDashboard,
      iconClass: 'text-emerald-700 dark:text-emerald-200',
      actions: [{ label: 'Manage Programmes', to: '/admin/programmes' }],
      visible: true,
    },
    {
      title: 'LMS Course Management',
      description:
        'Manage programme courses, modules, lessons, manuals, video links, quizzes, and certificates.',
      icon: BookOpen,
      iconClass: 'text-emerald-700 dark:text-emerald-200',
      actions: [
        { label: 'View Certificates', to: '/admin/certificates', variant: 'secondary' as const },
        { label: 'Manage LMS', to: '/admin/lms' },
      ],
      visible: true,
    },
    {
      title: 'Admissions Review',
      description: 'Review submitted applications, inspect uploaded documents, and record decisions.',
      icon: FileText,
      iconClass: 'text-emerald-700 dark:text-emerald-200',
      actions: [{ label: 'Review Applications', to: '/admin/admissions' }],
      visible: isAdmissionsReviewerRole(profile?.role),
    },
    {
      title: 'Tuition Payments',
      description: 'View tuition payment references, verification status, and enrollment records.',
      icon: CreditCard,
      iconClass: 'text-emerald-700 dark:text-emerald-200',
      actions: [{ label: 'View Payments', to: '/admin/finance' }],
      visible: isFinanceRole(profile?.role),
    },
    {
      title: 'Operational Reports',
      description: 'Review role-scoped admissions, finance, enrolment, and LMS aggregates with controlled CSV export.',
      icon: BarChart3,
      iconClass: 'text-emerald-700 dark:text-emerald-200',
      actions: [{ label: 'Open Reports', to: '/admin/reports' }],
      visible: true,
    },
    {
      title: 'Announcements',
      description: 'Send a broadcast notification to every user, a specific role, or one programme\'s active students.',
      icon: Megaphone,
      iconClass: 'text-emerald-700 dark:text-emerald-200',
      actions: [{ label: 'Send Announcement', to: '/admin/announcements' }],
      visible: true,
    },
  ];

  return (
    <PageShell
      eyebrow="Admin"
      title="Admin dashboard"
      description="Administrative modules will manage content, admissions, payments, LMS records, and users with role-based access control."
    >
      <div className="mx-auto w-full max-w-6xl font-sans">
        <LmsOverviewStrip />

        <div className="grid items-stretch gap-5 md:auto-rows-fr md:grid-cols-2">
          {activeModules
            .filter((module) => module.visible)
            .map((module) => (
              <AdminModuleCard key={module.title} {...module} />
            ))}
        </div>

        <section className="mt-8 rounded-xl bg-white p-6 shadow-[0_10px_30px_rgba(15,23,42,0.07)] dark:bg-[#161F30]/95 dark:shadow-[0_24px_70px_rgba(0,0,0,0.24)]">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 shadow-sm dark:bg-emerald-400/10 dark:text-emerald-200">
              <Award className="h-5 w-5" aria-hidden />
            </div>
            <div>
              <h2 className="text-sm font-bold uppercase tracking-wide text-[#1F2937] dark:text-white">
                Future Scope / Phase 2
              </h2>
              <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
                Planned admin capabilities will be added one phase at a time.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {futureModules.map((module) => (
              <div
                key={module}
                aria-disabled="true"
                className="rounded-full bg-slate-100 px-4 py-2 text-sm font-semibold text-slate-600 dark:bg-white/10 dark:text-slate-300"
              >
                {module}
              </div>
            ))}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

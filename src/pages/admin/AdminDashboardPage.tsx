import { Award, BookOpen, CreditCard, FileEdit, FileText, LayoutDashboard, Layers, Users } from 'lucide-react';
import type { LucideIcon } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Card } from '../../components/ui/Card';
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
  'Notifications',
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
  accentClass: string;
  iconClass: string;
  actions: AdminAction[];
};

function actionClass(variant: AdminAction['variant']) {
  if (variant === 'secondary') {
    return 'inline-flex h-10 items-center justify-center rounded-md border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50';
  }

  return 'inline-flex h-10 items-center justify-center rounded-md border border-brand-700 bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:border-brand-600 hover:bg-brand-600';
}

function AdminModuleCard({
  title,
  description,
  icon: Icon,
  accentClass,
  iconClass,
  actions,
}: AdminModuleCardProps) {
  return (
    <article
      className={[
        'flex h-full min-h-[220px] flex-col justify-between rounded border border-slate-200 bg-white p-6 shadow-sm',
        'transition hover:-translate-y-0.5 hover:shadow-md',
        accentClass,
      ].join(' ')}
    >
      <div className="flex items-start gap-4">
        <div className={['rounded bg-slate-50 p-3', iconClass].join(' ')}>
          <Icon className="h-5 w-5" aria-hidden />
        </div>
        <div>
          <h2 className="text-lg font-semibold text-slate-950">{title}</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600">{description}</p>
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
    <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
      {tiles.map((tile) => (
        <Card key={tile.label} className="flex items-center gap-3 p-4">
          <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded bg-brand-50 text-brand-700 dark:bg-brand-500/10 dark:text-brand-200">
            <tile.icon className="h-4 w-4" aria-hidden="true" />
          </span>
          <div className="min-w-0">
            <p
              className={[
                'break-words font-bold text-slate-950 dark:text-white',
                typeof tile.value === 'string' ? 'text-sm leading-snug' : 'text-xl leading-tight',
              ].join(' ')}
            >
              {tile.value}
            </p>
            <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
              {tile.label}
            </p>
          </div>
        </Card>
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
      accentClass: 'border-l-4 border-l-brand-700',
      iconClass: 'text-brand-700',
      actions: [{ label: 'Manage Programmes', to: '/admin/programmes' }],
      visible: true,
    },
    {
      title: 'LMS Course Management',
      description:
        'Manage programme courses, modules, lessons, manuals, video links, quizzes, and certificates.',
      icon: BookOpen,
      accentClass: 'border-l-4 border-l-slate-700',
      iconClass: 'text-slate-700',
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
      accentClass: 'border-l-4 border-l-accent-500',
      iconClass: 'text-accent-600',
      actions: [{ label: 'Review Applications', to: '/admin/admissions' }],
      visible: isAdmissionsReviewerRole(profile?.role),
    },
    {
      title: 'Tuition Payments',
      description: 'View tuition payment references, verification status, and enrollment records.',
      icon: CreditCard,
      accentClass: 'border-l-4 border-l-emerald-600',
      iconClass: 'text-emerald-700',
      actions: [{ label: 'View Payments', to: '/admin/finance' }],
      visible: isFinanceRole(profile?.role),
    },
  ];

  return (
    <PageShell
      eyebrow="Admin"
      title="Admin dashboard"
      description="Administrative modules will manage content, admissions, payments, LMS records, and users with role-based access control."
    >
      <div className="mx-auto w-full max-w-6xl">
        <LmsOverviewStrip />

        <div className="grid items-stretch gap-5 md:auto-rows-fr md:grid-cols-2">
          {activeModules
            .filter((module) => module.visible)
            .map((module) => (
              <AdminModuleCard key={module.title} {...module} />
            ))}
        </div>

        <section className="mt-8 rounded border border-slate-200 bg-slate-50/80 p-5">
          <div className="flex items-center gap-3">
            <div className="rounded bg-white p-2 text-slate-500 shadow-sm">
              <Award className="h-4 w-4" aria-hidden />
            </div>
            <div>
              <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-700">
                Future Scope / Phase 2
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Planned admin capabilities will be added one phase at a time.
              </p>
            </div>
          </div>

          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {futureModules.map((module) => (
              <div
                key={module}
                aria-disabled="true"
                className="rounded border border-slate-200/70 bg-slate-100 px-3 py-2 text-sm font-medium text-slate-500"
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

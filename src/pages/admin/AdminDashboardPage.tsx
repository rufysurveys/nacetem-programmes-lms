import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';
import { useAuth } from '../../hooks/useAuth';
import { isAdmissionsReviewerRole, isFinanceRole } from '../../lib/auth/roles';

const modules = [
  'Applications',
  'Admissions Review',
  'Payments',
  'Enrollments',
  'LMS Courses',
  'Certificates',
  'Users and Roles',
];

export function AdminDashboardPage() {
  const { profile } = useAuth();

  return (
    <PageShell
      eyebrow="Admin"
      title="Admin dashboard"
      description="Administrative modules will manage content, admissions, payments, LMS records, and users with role-based access control."
    >
      <div className="mb-6 rounded border border-brand-100 bg-brand-50 p-5">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-brand-900">Programme CMS</h2>
            <p className="mt-1 text-sm text-brand-900/75">
              Manage programme landing page content, fees, FAQs, hero images, and publishing.
            </p>
          </div>
          <Link
            to="/admin/programmes"
            className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            Manage Programmes
          </Link>
        </div>
      </div>

      <div className="mb-6 rounded border border-slate-200 bg-white p-5 shadow-soft">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h2 className="text-lg font-semibold text-slate-950">LMS Course Management</h2>
            <p className="mt-1 text-sm text-slate-600">
              Manage programme courses, modules, lessons, manuals, video links, quizzes, and
              certificates.
            </p>
          </div>
          <div className="flex flex-wrap gap-3">
            <Link
              to="/admin/lms"
              className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              Manage LMS
            </Link>
            <Link
              to="/admin/certificates"
              className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              View Certificates
            </Link>
          </div>
        </div>
      </div>

      {isAdmissionsReviewerRole(profile?.role) ? (
        <div className="mb-6 rounded border border-accent-500/30 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Admissions Review</h2>
              <p className="mt-1 text-sm text-slate-600">
                Review submitted applications, inspect uploaded documents, and record decisions.
              </p>
            </div>
            <Link
              to="/admin/admissions"
              className="rounded bg-accent-500 px-4 py-2 text-sm font-semibold text-white transition hover:bg-accent-600"
            >
              Review Applications
            </Link>
          </div>
        </div>
      ) : null}

      {isFinanceRole(profile?.role) ? (
        <div className="mb-6 rounded border border-emerald-500/30 bg-white p-5 shadow-soft">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">Tuition Payments</h2>
              <p className="mt-1 text-sm text-slate-600">
                View tuition payment references, verification status, and enrollment records.
              </p>
            </div>
            <Link
              to="/admin/finance"
              className="rounded bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
            >
              View Payments
            </Link>
          </div>
        </div>
      ) : null}

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {modules.map((module) => (
          <PlaceholderCard
            key={module}
            title={module}
            description="Phase 1 placeholder. Full management screens will be added one phase at a time."
          />
        ))}
      </div>
    </PageShell>
  );
}

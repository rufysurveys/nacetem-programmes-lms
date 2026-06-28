import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

const modules = [
  'Programmes',
  'Landing Page Content',
  'Applications',
  'Admissions Review',
  'Payments',
  'Enrollments',
  'LMS Courses',
  'Certificates',
  'Users and Roles',
];

export function AdminDashboardPage() {
  return (
    <PageShell
      eyebrow="Admin"
      title="Admin dashboard"
      description="Administrative modules will manage content, admissions, payments, LMS records, and users with role-based access control."
    >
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

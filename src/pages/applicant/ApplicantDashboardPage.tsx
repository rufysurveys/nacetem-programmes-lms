import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

export function ApplicantDashboardPage() {
  return (
    <PageShell
      eyebrow="Applicant"
      title="Applicant dashboard"
      description="Applicants will track draft applications, payment verification, admissions decisions, corrections, and tuition steps here."
    >
      <div className="grid gap-5 md:grid-cols-2">
        <PlaceholderCard
          title="Applications"
          description="Application records and review status will appear here after database tables are added."
        />
        <PlaceholderCard
          title="Next steps"
          description="Accepted applicants will see tuition payment and enrollment instructions here."
        />
      </div>
    </PageShell>
  );
}

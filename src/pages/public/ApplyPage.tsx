import { useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

export function ApplyPage() {
  const { programmeSlug } = useParams();

  return (
    <PageShell
      eyebrow="Application"
      title="Application form"
      description={`Placeholder application form for ${programmeSlug ?? 'selected programme'}. Payment and database submission will be added in later phases.`}
    >
      <div className="grid gap-5 lg:grid-cols-2">
        <PlaceholderCard
          title="Applicant Information"
          description="Personal details, academic history, employment history, document uploads, and declaration fields will be built here."
        />
        <PlaceholderCard
          title="Application Fee"
          description="The ₦5,000 application fee workflow is intentionally not implemented in Phase 1."
        />
      </div>
    </PageShell>
  );
}

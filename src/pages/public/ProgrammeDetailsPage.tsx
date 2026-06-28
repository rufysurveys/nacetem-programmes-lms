import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

export function ProgrammeDetailsPage() {
  const { programmeSlug } = useParams();

  return (
    <PageShell
      eyebrow="Programme Details"
      title="Programme landing page"
      description={`Placeholder route for ${programmeSlug ?? 'selected programme'}. Later phases will load this content from Supabase instead of hardcoding it.`}
    >
      <div className="grid gap-5 lg:grid-cols-3">
        <PlaceholderCard
          title="Overview"
          description="Admin-managed overview, outcomes, duration, delivery mode, and programme highlights."
        />
        <PlaceholderCard
          title="Requirements"
          description="Admission requirements and required documents will be managed by administrators."
        />
        <PlaceholderCard
          title="Fees"
          description="Application and tuition fee display will come from programme settings."
        />
      </div>
      <div className="mt-8">
        <Link
          to={`/apply/${programmeSlug ?? ''}`}
          className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
        >
          Start Application
        </Link>
      </div>
    </PageShell>
  );
}

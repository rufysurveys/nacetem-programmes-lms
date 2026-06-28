import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';

const programmePlaceholders = [
  {
    slug: 'postgraduate-diploma-technology-management',
    title: 'Postgraduate Diploma in Technology Management',
  },
  {
    slug: 'professional-masters-technology-management',
    title: 'Professional Masters in Technology Management',
  },
  {
    slug: 'professional-master-nanoscience-nanotechnology',
    title: 'Professional Master in Nanoscience/Nanotechnology',
  },
];

export function ProgrammesPage() {
  return (
    <PageShell
      eyebrow="Programmes"
      title="Available programmes"
      description="These placeholders will be replaced by programme records and landing page content managed from the admin dashboard."
    >
      <div className="grid gap-5 md:grid-cols-3">
        {programmePlaceholders.map((programme) => (
          <PlaceholderCard
            key={programme.slug}
            title={programme.title}
            description="CMS-driven description, requirements, fees, and application details will appear here."
          >
            <div className="flex flex-wrap gap-3">
              <Link
                to={`/programmes/${programme.slug}`}
                className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Details
              </Link>
              <Link
                to={`/apply/${programme.slug}`}
                className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Apply
              </Link>
            </div>
          </PlaceholderCard>
        ))}
      </div>
    </PageShell>
  );
}

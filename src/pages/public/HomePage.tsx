import { Link } from 'react-router-dom';
import { PartnersSection } from '../../components/public/PartnersSection';
import { PlaceholderCard } from '../../components/ui/PlaceholderCard';
import { useAuth } from '../../hooks/useAuth';

const workflowCards = [
  {
    title: 'Programme Landing Pages',
    description: 'Public pages will load programme content from Supabase-managed CMS records.',
  },
  {
    title: 'Admissions',
    description: 'Applicants will apply, pay the application fee, and track review decisions.',
  },
  {
    title: 'LMS Access',
    description: 'Students will access learning materials after verified tuition payment.',
  },
];

export function HomePage() {
  const { isAuthenticated } = useAuth();

  return (
    <section className="bg-white">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-[1.1fr_0.9fr] lg:px-8">
        <div className="flex flex-col justify-center">
          <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
            Admissions + Programmes + LMS
          </p>
          <h1 className="mt-4 text-4xl font-bold text-slate-950 sm:text-5xl">
            Empowering Innovators Through Technology Management.
          </h1>
          <p className="mt-5 max-w-2xl text-lg leading-8 text-slate-600">
            A modern foundation for programme landing pages, application review, verified
            enrollment, and student learning access.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link
              to="/programmes"
              className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              View Programmes
            </Link>
            {!isAuthenticated ? (
              <Link
                to="/login"
                className="rounded border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Login
              </Link>
            ) : null}
          </div>
        </div>
        <div className="grid gap-4">
          {workflowCards.map((card) => (
            <PlaceholderCard key={card.title} title={card.title} description={card.description} />
          ))}
        </div>
      </div>

      <PartnersSection />
    </section>
  );
}

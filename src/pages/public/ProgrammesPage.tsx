import { ArrowRight, Clock, CreditCard, GraduationCap, MapPinned, Pencil, Search } from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PartnersSection } from '../../components/public/PartnersSection';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { usePublishedProgrammes } from '../../hooks/useProgrammes';
import { isAdminRole } from '../../lib/auth/roles';
import { formatCurrency } from '../../lib/utils/format';
import { getProgrammeImageUrl } from '../../lib/utils/programmeImages';

type SortOption = 'title-asc' | 'title-desc' | 'duration-asc';

function getProgrammeType(title: string) {
  const normalizedTitle = title.toLowerCase();

  if (normalizedTitle.includes('m.tech') || normalizedTitle.includes('nanoscience')) {
    return 'M.Tech';
  }

  if (normalizedTitle.includes('postgraduate diploma')) {
    return 'Postgraduate Diploma';
  }

  if (normalizedTitle.includes('master')) {
    return 'Master';
  }

  return 'Other';
}

function durationInMonths(duration: string) {
  const normalizedDuration = duration.toLowerCase();
  const monthMatch = normalizedDuration.match(/(\d+)\s*months?/);
  const semesterMatch = normalizedDuration.match(/(\d+)\s*semesters?/);
  const yearMatch = normalizedDuration.match(/(\d+)\s*years?/);

  if (monthMatch) return Number(monthMatch[1]);
  if (semesterMatch) return Number(semesterMatch[1]) * 6;
  if (yearMatch) return Number(yearMatch[1]) * 12;
  return Number.POSITIVE_INFINITY;
}

export function ProgrammesPage() {
  const { data: programmes, error, loading } = usePublishedProgrammes();
  const { profile } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedStudyMode, setSelectedStudyMode] = useState('all');
  const [selectedProgramType, setSelectedProgramType] = useState('all');
  const [sortBy, setSortBy] = useState<SortOption>('title-asc');
  const canEditProgrammes = isAdminRole(profile?.role);

  const studyModes = useMemo(
    () => [...new Set(programmes.map((programme) => programme.study_mode).filter(Boolean))].sort(),
    [programmes],
  );

  const programTypes = useMemo(
    () => [...new Set(programmes.map((programme) => getProgrammeType(programme.title)))].sort(),
    [programmes],
  );

  const filteredProgrammes = useMemo(() => {
    const normalizedQuery = searchQuery.trim().toLowerCase();
    const matchingProgrammes = programmes.filter((programme) => {
      const matchesSearch =
        !normalizedQuery ||
        [programme.title, programme.description, programme.hero_subheading]
          .join(' ')
          .toLowerCase()
          .includes(normalizedQuery);
      const matchesStudyMode =
        selectedStudyMode === 'all' || programme.study_mode === selectedStudyMode;
      const matchesProgramType =
        selectedProgramType === 'all' || getProgrammeType(programme.title) === selectedProgramType;

      return matchesSearch && matchesStudyMode && matchesProgramType;
    });

    return [...matchingProgrammes].sort((first, second) => {
      if (sortBy === 'title-desc') return second.title.localeCompare(first.title);
      if (sortBy === 'duration-asc') {
        return durationInMonths(first.duration) - durationInMonths(second.duration);
      }
      return first.title.localeCompare(second.title);
    });
  }, [programmes, searchQuery, selectedProgramType, selectedStudyMode, sortBy]);

  if (loading) {
    return <LoadingState title="Loading programmes" description="Fetching published programmes." />;
  }

  return (
    <>
      <section className="relative overflow-hidden bg-brand-900 text-white">
        <div className="absolute inset-0 opacity-20">
          <img
            src="/images/programmes/professional-master-technology-management.png"
            alt=""
            className="h-full w-full object-cover"
          />
        </div>
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(184,138,46,0.28),transparent_34%),linear-gradient(135deg,rgba(6,52,46,0.96),rgba(15,23,42,0.9))]" />
        <div className="relative mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8 lg:py-20">
          <div className="max-w-5xl">
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-500">
              NACETEM Admissions
            </p>
            <h1 className="mt-4 text-4xl font-bold tracking-tight text-white sm:text-5xl">
              Professional programmes for technology, innovation, and advanced science leadership.
            </h1>
            <p className="mt-5 max-w-3xl text-lg leading-8 text-white/80">
              Explore database-managed postgraduate and professional programmes, then apply online
              when you find the right fit.
            </p>
          </div>

          <div className="mt-8 flex max-w-5xl flex-col gap-3 rounded-lg border border-white/15 bg-white/10 px-4 py-3 text-sm backdrop-blur sm:flex-row sm:items-center sm:gap-6">
            <p className="flex items-center gap-2 text-white/90">
              <CreditCard className="h-4 w-4 shrink-0 text-accent-500" aria-hidden="true" />
              <span><strong className="text-white">Application Fee:</strong> {formatCurrency(500000)}</span>
            </p>
            <span className="hidden h-5 w-px bg-white/20 sm:block" aria-hidden="true" />
            <p className="flex items-center gap-2 text-white/90">
              <Clock className="h-4 w-4 shrink-0 text-accent-500" aria-hidden="true" />
              <span><strong className="text-white">Admissions Review:</strong> 5 to 10 business days after payment</span>
            </p>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {canEditProgrammes ? (
          <div className="mb-6 flex flex-col gap-3 rounded border border-brand-100 bg-brand-50 p-4 text-brand-900 sm:flex-row sm:items-center sm:justify-between dark:border-emerald-500/20 dark:bg-emerald-500/10 dark:text-emerald-50">
            <div>
              <p className="text-sm font-semibold">Admin editing is available</p>
              <p className="mt-1 text-sm leading-6 text-brand-900/75 dark:text-emerald-50">
                Programme fees, FAQs, and landing page copy are managed from the CMS.
              </p>
            </div>
            <Link
              to="/admin/programmes"
              className="inline-flex items-center justify-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              <Pencil className="h-4 w-4" aria-hidden="true" />
              Open CMS
            </Link>
          </div>
        ) : null}

        {!error && programmes.length > 0 ? (
          <div className="mb-8 grid gap-4 rounded-xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-700 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-[minmax(260px,1fr)_repeat(3,minmax(150px,0.45fr))]">
            <label className="relative block sm:col-span-2 lg:col-span-1">
              <span className="sr-only">Search programmes</span>
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
              <input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search programmes..."
                className="h-11 w-full rounded-lg border border-slate-300 bg-white py-2 pl-10 pr-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:focus:ring-brand-500/20"
              />
            </label>

            <label>
              <span className="sr-only">Study mode</span>
              <select value={selectedStudyMode} onChange={(event) => setSelectedStudyMode(event.target.value)} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:ring-brand-500/20">
                <option value="all">All study modes</option>
                {studyModes.map((mode) => <option key={mode} value={mode}>{mode}</option>)}
              </select>
            </label>

            <label>
              <span className="sr-only">Programme type</span>
              <select value={selectedProgramType} onChange={(event) => setSelectedProgramType(event.target.value)} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:ring-brand-500/20">
                <option value="all">All programme types</option>
                {programTypes.map((type) => <option key={type} value={type}>{type}</option>)}
              </select>
            </label>

            <label>
              <span className="sr-only">Sort programmes</span>
              <select value={sortBy} onChange={(event) => setSortBy(event.target.value as SortOption)} className="h-11 w-full rounded-lg border border-slate-300 bg-white px-3 text-sm text-slate-700 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-200 dark:focus:ring-brand-500/20">
                <option value="title-asc">Title: A to Z</option>
                <option value="title-desc">Title: Z to A</option>
                <option value="duration-asc">Duration: shortest first</option>
              </select>
            </label>
          </div>
        ) : null}

        {!error && programmes.length === 0 ? (
          <Alert>No programmes are published yet.</Alert>
        ) : !error && filteredProgrammes.length === 0 ? (
          <Alert>No programmes match your search and filters.</Alert>
        ) : (
          <div className="grid gap-7 lg:grid-cols-3">
            {filteredProgrammes.map((programme) => (
              <article
                key={programme.id}
                className="group flex h-full flex-col overflow-hidden rounded border border-slate-200 bg-white shadow-soft transition duration-300 hover:-translate-y-1 hover:shadow-xl dark:border-slate-700 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
              >
                <div className="relative aspect-[16/11] overflow-hidden bg-slate-100 dark:bg-slate-800">
                  {getProgrammeImageUrl(programme) ? (
                    <img
                      src={getProgrammeImageUrl(programme) ?? ''}
                      alt=""
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-brand-50 text-sm font-semibold text-brand-700 dark:bg-brand-900/40 dark:text-emerald-200">
                      NACETEM Programme
                    </div>
                  )}
                </div>

                <div className="flex flex-1 flex-col p-6">
                  <div className="grid min-h-[104px] grid-cols-2 content-start gap-2 text-xs font-semibold text-slate-600 dark:text-slate-300">
                    <span className="inline-flex min-w-0 items-center gap-2 rounded bg-slate-100 px-3 py-2 dark:bg-slate-800">
                      <Clock className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      <span className="line-clamp-2">{programme.duration || 'Duration TBA'}</span>
                    </span>
                    <span className="inline-flex min-w-0 items-center gap-2 rounded bg-slate-100 px-3 py-2 dark:bg-slate-800">
                      <MapPinned className="h-4 w-4 text-brand-700" aria-hidden="true" />
                      <span className="line-clamp-2">{programme.study_mode || 'Mode TBA'}</span>
                    </span>
                    <span className="col-span-2 inline-flex items-center gap-2 rounded bg-slate-100 px-3 py-2 dark:bg-slate-800">
                      <CreditCard className="h-4 w-4 text-accent-600" aria-hidden="true" />
                      Application Fee: {formatCurrency(programme.application_fee)}
                    </span>
                  </div>

                  <h2 className="mt-5 min-h-14 text-xl font-bold leading-7 text-slate-950 dark:text-white">
                    {programme.title}
                  </h2>
                  <p className="mt-3 min-h-24 line-clamp-4 text-sm leading-6 text-slate-600 dark:text-slate-300">
                    {programme.hero_subheading || programme.description}
                  </p>

                  <div className="mt-5 rounded bg-brand-50 p-4 text-sm leading-6 text-brand-900/75 dark:bg-brand-900/40 dark:text-emerald-100">
                    {programme.application_processing_time}
                  </div>

                  <div className="mt-auto flex flex-wrap gap-3 pt-6">
                    <Link
                      to={`/programmes/${programme.slug}`}
                      className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                    >
                      View Programme
                      <ArrowRight className="h-4 w-4" aria-hidden="true" />
                    </Link>
                    <Link
                      to={`/apply/${programme.slug}`}
                      className="inline-flex items-center gap-2 rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                    >
                      <GraduationCap className="h-4 w-4" aria-hidden="true" />
                      Apply Now
                    </Link>
                    {canEditProgrammes ? (
                      <Link
                        to={`/admin/programmes?edit=${programme.slug}`}
                        className="inline-flex items-center gap-2 rounded border border-brand-200 bg-brand-50 px-4 py-2 text-sm font-semibold text-brand-800 transition hover:bg-brand-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-100 dark:hover:bg-emerald-500/20"
                      >
                        <Pencil className="h-4 w-4" aria-hidden="true" />
                        Edit in CMS
                      </Link>
                    ) : null}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>

      <PartnersSection compact />
    </>
  );
}

import { Building2, Handshake, Landmark, Microscope } from 'lucide-react';

const partners = [
  { name: 'Government Agencies', focus: 'Policy and public-sector innovation', icon: Landmark },
  { name: 'Universities', focus: 'Academic pathways and faculty expertise', icon: Building2 },
  { name: 'Research Institutes', focus: 'Applied science and technology transfer', icon: Microscope },
  { name: 'Industry Partners', focus: 'Professional practice and workplace insight', icon: Handshake },
];

const partnerLogos = [
  {
    name: 'Obafemi Awolowo University',
    logoUrl: '/images/partners/oau-logo-transparent.png',
  },
  {
    name: 'Federal University of Technology, Minna',
    logoUrl: '/images/partners/fut-minna-transparent.png',
  },
  {
    name: 'ARCO Worldwide',
    logoUrl: '/images/partners/arco-worldwide-cropped.png',
  },
];

type PartnersSectionProps = {
  compact?: boolean;
};

export function PartnersSection({ compact = false }: PartnersSectionProps) {
  return (
    <section className="border-y border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-950/60">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-[0.8fr_1.2fr] lg:items-end">
          <div>
            <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
              Partners
            </p>
            <h2 className="mt-3 text-3xl font-bold text-slate-950 dark:text-white">
              Built with a network for technology leadership
            </h2>
            <p className="mt-4 text-base leading-7 text-slate-600 dark:text-slate-300">
              NACETEM works across public institutions, academia, research, and industry to keep
              programme delivery connected to real development priorities.
            </p>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            {partners.map((partner) => {
              const Icon = partner.icon;

              return (
                <article
                  key={partner.name}
                  className="flex min-h-32 items-start gap-4 rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded bg-brand-50 text-brand-700 dark:bg-brand-900/40 dark:text-emerald-200">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="text-base font-bold text-slate-950 dark:text-white">
                      {partner.name}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      {partner.focus}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>
        </div>

        {!compact ? (
          <div className="mt-8 overflow-hidden py-6">
            <div className="partner-marquee flex w-max items-stretch gap-6">
              {[...partnerLogos, ...partnerLogos].map((partner, index) => (
                <article
                  key={`${partner.name}-${index}`}
                  className="group flex h-24 min-w-60 items-center justify-center rounded-xl border border-slate-100 bg-white p-6 shadow-sm transition-all duration-300 hover:scale-[1.02] dark:border-white/10 dark:bg-white/5 dark:shadow-none dark:backdrop-blur-sm"
                >
                  <img
                    src={partner.logoUrl}
                    alt={`${partner.name} logo`}
                    className="h-16 w-auto max-w-48 object-contain object-center opacity-70 grayscale transition-all duration-300 group-hover:opacity-100 group-hover:grayscale-0"
                  />
                </article>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    </section>
  );
}

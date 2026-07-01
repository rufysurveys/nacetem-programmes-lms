import { GraduationCap, ShieldAlert } from 'lucide-react';
import { Link } from 'react-router-dom';

const platformLinks = [
  { label: 'Programmes', href: '/programmes' },
  { label: 'Admissions', href: '/apply/pgd-technology-management' },
  { label: 'Applicant Portal', href: '/applicant' },
  { label: 'LMS Login', href: '/lms' },
];

const aboutNacetemUrl = import.meta.env.VITE_NACETEM_ABOUT_URL ?? 'http://localhost:3000/about';

const institutionLinks = [
  { label: 'About NACETEM', href: aboutNacetemUrl, external: true },
  { label: 'Capacity Building', href: '/programmes' },
  { label: 'Policy Research', href: '/programmes' },
  { label: 'STI Dashboard', href: '/admin' },
];

const utilityLinks = [
  { label: 'Privacy Policy', href: '/' },
  { label: 'Terms of Service', href: '/' },
];

const socialLinks = [
  {
    label: 'LinkedIn',
    href: 'https://www.linkedin.com/company/nacetem',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M6.94 8.98H3.56V20h3.38V8.98ZM7.16 5.58A1.94 1.94 0 1 0 3.28 5.6a1.94 1.94 0 0 0 3.88-.02ZM20.72 13.68c0-3.4-1.82-4.98-4.24-4.98a3.66 3.66 0 0 0-3.3 1.82h-.05V8.98H9.9V20h3.36v-5.45c0-1.44.27-2.83 2.05-2.83 1.76 0 1.78 1.65 1.78 2.92V20h3.37l.26-6.32Z" />
      </svg>
    ),
  },
  {
    label: 'Facebook',
    href: 'https://www.facebook.com/nacetem/',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M14.2 8.5V6.9c0-.78.52-.96.89-.96h2.27V2.1L14.22 2c-3.48 0-4.28 2.6-4.28 4.27V8.5H7.2v3.95h2.74V22h4.26v-9.55h3.55l.17-1.55.27-2.4H14.2Z" />
      </svg>
    ),
  },
  {
    label: 'Instagram',
    href: 'https://www.instagram.com/nacetem/',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="none" aria-hidden="true">
        <rect width="15.5" height="15.5" x="4.25" y="4.25" rx="4" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="12" cy="12" r="3.4" stroke="currentColor" strokeWidth="1.8" />
        <circle cx="16.8" cy="7.2" r="1.1" fill="currentColor" />
      </svg>
    ),
  },
  {
    label: 'WhatsApp',
    href: 'https://whatsapp.com/channel/nacetem',
    icon: (
      <svg className="h-5 w-5" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d="M19.08 4.92A9.95 9.95 0 0 0 3.4 16.9L2 22l5.24-1.37A9.95 9.95 0 0 0 19.08 4.92Zm-7.04 15.02a8.1 8.1 0 0 1-4.13-1.13l-.3-.18-3.1.82.83-3.03-.2-.31a8.08 8.08 0 1 1 6.9 3.83Zm4.43-6.07c-.24-.12-1.43-.7-1.65-.78-.22-.08-.38-.12-.54.12-.16.24-.62.78-.76.94-.14.16-.28.18-.52.06-.24-.12-1.02-.38-1.95-1.2a7.28 7.28 0 0 1-1.35-1.68c-.14-.24-.02-.37.1-.49.12-.11.24-.28.36-.42.12-.14.16-.24.24-.4.08-.16.04-.3-.02-.42-.06-.12-.54-1.3-.74-1.78-.2-.47-.4-.4-.54-.41h-.46c-.16 0-.42.06-.64.3-.22.24-.84.82-.84 2s.86 2.32.98 2.48c.12.16 1.7 2.6 4.12 3.64.58.25 1.03.4 1.38.51.58.18 1.1.16 1.52.1.46-.07 1.43-.58 1.63-1.14.2-.56.2-1.04.14-1.14-.06-.1-.22-.16-.46-.28Z" />
      </svg>
    ),
  },
];

export function Footer() {
  return (
    <footer className="border-t border-white/50 bg-white/40 py-16 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] md:backdrop-blur-2xl">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-12 md:grid-cols-4">
          <div>
            <Link to="/" className="inline-flex items-center gap-3">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-700 text-white dark:bg-emerald-600">
                <GraduationCap className="h-6 w-6" aria-hidden="true" />
              </span>
              <span>
                <span className="block text-base font-extrabold tracking-tight text-slate-900 dark:text-white">
                  NACETEM
                </span>
                <span className="block text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                  Programmes LMS
                </span>
              </span>
            </Link>
            <p className="mt-5 max-w-xs text-sm leading-6 text-slate-600 dark:text-slate-300">
              Advancing science, technology, and innovation through verified learning.
            </p>
            <div className="flex items-center gap-4 mt-6" aria-label="Connect With Us">
              {socialLinks.map((link) => (
                <a
                  key={link.label}
                  href={link.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={link.label}
                  className="p-2.5 rounded-full bg-slate-100 dark:bg-slate-800 text-slate-500 dark:text-slate-400 hover:bg-emerald-100 hover:text-emerald-700 dark:hover:bg-slate-700 dark:hover:text-emerald-400 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900 active:scale-90"
                >
                  {link.icon}
                </a>
              ))}
            </div>
          </div>

          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
              Platform
            </h2>
            <nav className="mt-5 grid gap-3 text-sm">
              {platformLinks.map((link) => (
                <Link
                  key={link.label}
                  to={link.href}
                  className="text-slate-600 transition-colors hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"
                >
                  {link.label}
                </Link>
              ))}
            </nav>
          </div>

          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
              Institution
            </h2>
            <nav className="mt-5 grid gap-3 text-sm">
              {institutionLinks.map((link) =>
                link.external ? (
                  <a
                    key={link.label}
                    href={link.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-slate-600 transition-colors hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"
                  >
                    {link.label}
                  </a>
                ) : (
                  <Link
                    key={link.label}
                    to={link.href}
                    className="text-slate-600 transition-colors hover:text-emerald-700 dark:text-slate-300 dark:hover:text-emerald-300"
                  >
                    {link.label}
                  </Link>
                ),
              )}
            </nav>
          </div>

          <div>
            <h2 className="text-sm font-extrabold uppercase tracking-wide text-slate-900 dark:text-white">
              Contact Us
            </h2>
            <div className="mt-5 grid gap-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
              <a
                href="mailto:info@nacetem.gov.ng"
                className="transition-colors hover:text-emerald-700 dark:hover:text-emerald-300"
              >
                info@nacetem.gov.ng
              </a>
              <p>NACETEM Headquarters, Abuja, Nigeria</p>
              <a
                href="http://localhost:3000/grievance-redress"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center mt-4 px-5 py-2.5 text-sm font-semibold rounded-lg bg-amber-600 hover:bg-amber-700 dark:bg-amber-700 dark:hover:bg-amber-600 text-white shadow-md hover:shadow-lg active:scale-95 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-amber-500 focus:ring-offset-2 dark:focus:ring-offset-slate-900"
              >
                <ShieldAlert className="mr-2 h-4 w-4" aria-hidden="true" />
                Submit a Grievance
              </a>
            </div>
          </div>
        </div>

        <div className="mt-12 flex flex-col gap-4 border-t border-slate-200 pt-8 text-sm text-slate-500 dark:border-slate-800 dark:text-slate-400 md:flex-row md:items-center md:justify-between">
          <p>© 2026 National Centre for Technology Management. All rights reserved.</p>
          <div className="flex flex-wrap gap-4">
            {utilityLinks.map((link) => (
              <Link
                key={link.label}
                to={link.href}
                className="transition-colors hover:text-emerald-700 dark:hover:text-emerald-300"
              >
                {link.label}
              </Link>
            ))}
          </div>
        </div>
      </div>
    </footer>
  );
}

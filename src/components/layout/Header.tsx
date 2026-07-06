import { BookOpen, LayoutDashboard, LogIn } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { isAdminSectionRole } from '../../lib/auth/roles';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Programmes', href: '/programmes' },
];

export function Header() {
  const { isAuthenticated, profile } = useAuth();
  const accountLabel = profile?.full_name || profile?.email || 'Account';
  const canSeeAdminSection = isAuthenticated && isAdminSectionRole(profile?.role);
  const canSeeLmsSection = isAuthenticated && profile?.role === 'student';
  const visibleNavItems = [
    ...navItems,
    ...(!isAuthenticated ? [{ label: 'Apply', href: '/apply/pgd-technology-management' }] : []),
    ...(canSeeLmsSection ? [{ label: 'LMS', href: '/lms' }] : []),
    ...(canSeeAdminSection ? [{ label: 'Admin', href: '/admin' }] : []),
  ];

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <NavLink
          to="/"
          className="inline-flex w-fit items-center rounded px-1 py-1"
          aria-label="NACETEM Digital Academy home"
        >
          <img
            src="/images/nda-icon-transparent.png"
            alt="NACETEM Digital Academy"
            className="h-20 w-auto max-w-[390px] object-contain sm:h-24"
          />
        </NavLink>

        <nav className="flex flex-wrap items-center gap-2 text-sm font-medium">
          {visibleNavItems.map((item) => (
            <NavLink
              key={item.href}
              to={item.href}
              className={({ isActive }) =>
                [
                  'rounded px-3 py-2 transition',
                  isActive ? 'bg-brand-50 text-brand-700' : 'text-slate-600 hover:bg-slate-100',
                ].join(' ')
              }
            >
              {item.label}
            </NavLink>
          ))}
          {isAuthenticated ? (
            <NavLink
              to="/profile"
              className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              {accountLabel}
            </NavLink>
          ) : (
            <NavLink
              to="/login"
              className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-white transition hover:bg-brand-600"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              Login
            </NavLink>
          )}
        </nav>
      </div>
      {canSeeAdminSection ? (
        <div className="border-t border-slate-100 bg-slate-50">
          <div className="mx-auto flex max-w-7xl flex-wrap gap-4 px-4 py-2 text-xs font-medium text-slate-500 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Admissions
            </span>
            <span className="inline-flex items-center gap-2">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Programme CMS
            </span>
            <span>Secure LMS access after verified tuition payment</span>
          </div>
        </div>
      ) : null}
    </header>
  );
}

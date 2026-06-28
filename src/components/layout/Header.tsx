import { BookOpen, GraduationCap, LayoutDashboard, LogIn, LogOut } from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHome } from '../../lib/auth/roles';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Programmes', href: '/programmes' },
  { label: 'Apply', href: '/apply/postgraduate-diploma-technology-management' },
  { label: 'Applicant', href: '/applicant' },
  { label: 'Admin', href: '/admin' },
  { label: 'LMS', href: '/lms' },
];

export function Header() {
  const { isAuthenticated, loading, profile, signOut } = useAuth();
  const navigate = useNavigate();

  async function handleLogout() {
    await signOut();
    navigate('/', { replace: true });
  }

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <NavLink to="/" className="flex items-center gap-3">
          <span className="grid h-11 w-11 place-items-center rounded bg-brand-700 text-white">
            <GraduationCap className="h-6 w-6" aria-hidden="true" />
          </span>
          <span>
            <span className="block text-base font-bold tracking-wide">NACETEM</span>
            <span className="block text-xs font-medium uppercase text-slate-500">
              Programmes LMS
            </span>
          </span>
        </NavLink>

        <nav className="flex flex-wrap items-center gap-2 text-sm font-medium">
          {navItems.map((item) => (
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
            <>
              <NavLink
                to={getRoleHome(profile?.role)}
                className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {profile?.role ?? 'Account'}
              </NavLink>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </>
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
    </header>
  );
}

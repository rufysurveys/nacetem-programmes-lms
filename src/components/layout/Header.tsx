import {
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  LogOut,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { canAccessRoute, isAdminSectionRole, LMS_ROUTE_ROLES } from '../../lib/auth/roles';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Programmes', href: '/programmes' },
];

export function Header() {
  const { isAuthenticated, loading, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const accountLabel = profile?.full_name || profile?.email || profile?.role || 'Account';
  const canSeeAdminSection = isAuthenticated && isAdminSectionRole(profile?.role);
  const canSeeLmsSection = isAuthenticated && canAccessRoute(profile?.role, LMS_ROUTE_ROLES);
  const visibleNavItems = [
    ...navItems,
    ...(!isAuthenticated ? [{ label: 'Apply', href: '/apply/pgd-technology-management' }] : []),
    ...(canSeeLmsSection ? [{ label: 'LMS', href: '/lms' }] : []),
    ...(canSeeAdminSection ? [{ label: 'Admin', href: '/admin' }] : []),
  ];

  async function handleLogout() {
    await signOut();
    navigate('/', { replace: true });
  }

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-white/50 bg-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] md:backdrop-blur-2xl">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:px-8">
          <NavLink
            to="/"
            className="inline-flex w-fit items-center justify-self-start rounded-xl px-3 py-2 transition hover:bg-white/20 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 dark:bg-white dark:shadow-sm dark:ring-1 dark:ring-white/70 dark:hover:bg-white dark:focus:ring-offset-slate-900"
            aria-label="NACETEM Digital Academy home"
          >
            <img
              src="/images/nda-icon-transparent.png"
              alt="NACETEM Digital Academy"
              className="h-14 w-auto max-w-[240px] object-contain drop-shadow-[0_2px_8px_rgba(15,23,42,0.18)] sm:h-16 dark:drop-shadow-[0_2px_10px_rgba(0,0,0,0.45)]"
            />
          </NavLink>

          <nav className="flex flex-wrap items-center gap-1 justify-self-center text-sm font-semibold">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                className={({ isActive }) =>
                  [
                    'rounded-full px-4 py-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:focus:ring-offset-slate-900',
                    isActive
                      ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300',
                  ].join(' ')
                }
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center justify-start gap-2 lg:justify-end">
            {isAuthenticated ? (
              <>
                <NavLink
                  to="/profile"
                  className="inline-flex min-w-0 items-center gap-2 rounded-full border border-white/50 bg-white/40 px-4 py-2 text-sm font-semibold text-slate-700 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-200 hover:border-emerald-300 hover:bg-white/60 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:border-slate-700/50 dark:bg-slate-900/40 dark:text-slate-300 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:border-emerald-500/50 dark:hover:bg-slate-800/50 dark:hover:text-emerald-300 dark:focus:ring-offset-slate-900"
                  aria-label="Open profile"
                >
                  <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-emerald-500/10 dark:text-emerald-300">
                    <UserCircle className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <span className="max-w-[12rem] truncate">{accountLabel}</span>
                  <ChevronDown className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
                </NavLink>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:focus:ring-offset-slate-900"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-all duration-200 hover:-translate-y-1 hover:bg-emerald-600 hover:shadow-lg focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:bg-emerald-600 dark:hover:bg-emerald-500 dark:focus:ring-offset-slate-900"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Login
              </button>
            )}
          </div>
        </div>
      </div>
      {canSeeAdminSection ? (
        <div className="border-b border-white/40 bg-white/25 backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-900/30">
          <div className="mx-auto flex max-w-7xl flex-wrap gap-2 px-4 py-2 text-xs font-semibold text-slate-600 dark:text-slate-300 sm:px-6 lg:px-8">
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900/60">
              <BookOpen className="h-4 w-4" aria-hidden="true" />
              Admissions
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900/60">
              <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
              Programme CMS
            </span>
            <span className="inline-flex items-center gap-2 rounded-full border border-slate-200 bg-white px-3 py-1.5 shadow-sm dark:border-slate-700 dark:bg-slate-900/60">
              <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              Verified LMS access
            </span>
          </div>
        </div>
      ) : null}
    </header>
  );
}

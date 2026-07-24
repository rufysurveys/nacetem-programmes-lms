import {
  BookOpen,
  ChevronDown,
  LayoutDashboard,
  LogIn,
  ShieldCheck,
  UserCircle,
} from 'lucide-react';
import { NavLink, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { canAccessRoute, isAdminSectionRole, LMS_ROUTE_ROLES, MESSAGING_ROUTE_ROLES, REPORTS_ROUTE_ROLES } from '../../lib/auth/roles';
import { MessagesBell } from './MessagesBell';
import { NotificationBell } from './NotificationBell';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Programmes', href: '/programmes' },
  { label: 'Why Study with NACETEM?', href: '/why-nacetem' },
  { label: 'Meet Our Facilitators', href: '/facilitators' },
];

export function Header() {
  const { isAuthenticated, profile } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const accountLabel = profile?.full_name || profile?.email || profile?.role || 'Account';
  const canSeeAdminSection = isAuthenticated && isAdminSectionRole(profile?.role);
  const canSeeLmsSection = isAuthenticated && canAccessRoute(profile?.role, LMS_ROUTE_ROLES);
  const canSeeMessaging = isAuthenticated && canAccessRoute(profile?.role, MESSAGING_ROUTE_ROLES);
  const canSeeReports = isAuthenticated && canAccessRoute(profile?.role, REPORTS_ROUTE_ROLES);
  const visibleNavItems = [
    ...navItems,
    ...(!isAuthenticated ? [{ label: 'Apply', href: '/apply/pgd-technology-management' }] : []),
    ...(canSeeLmsSection ? [{ label: 'LMS', href: '/lms' }] : []),
    ...(canSeeAdminSection ? [{ label: 'Admin', href: '/admin' }] : []),
    ...(canSeeReports ? [{ label: 'Reports', href: '/admin/reports' }] : []),
  ];

  return (
    <header className="sticky top-0 z-50">
      <div className="border-b border-slate-200/70 bg-white/90 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] backdrop-blur-xl dark:border-white/10 dark:bg-[#0B0F19] dark:shadow-[0_18px_55px_rgb(0,0,0,0.28)]">
        <div className="mx-auto grid max-w-7xl gap-4 px-4 py-3 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:px-8">
          <NavLink
            to="/"
            className="inline-flex w-fit items-center justify-self-start rounded-lg bg-transparent px-2 py-1.5 transition hover:bg-transparent focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 focus:ring-offset-white dark:bg-white dark:shadow-sm dark:hover:bg-white dark:focus:ring-emerald-300 dark:focus:ring-offset-[#0B0F19]"
            aria-label="NACETEM Digital Academy home"
          >
            <img
              src="/images/nda-icon-transparent.png"
              alt="NACETEM Digital Academy"
              className="h-12 w-auto max-w-[220px] object-contain sm:h-14"
            />
          </NavLink>

          <nav className="flex flex-wrap items-center gap-1 justify-self-center text-sm font-semibold">
            {visibleNavItems.map((item) => (
              <NavLink
                key={item.href}
                to={item.href}
                end={item.href === '/admin'}
                className={({ isActive }) => {
                  const itemIsActive = item.href === '/admin'
                    ? location.pathname === '/admin'
                    : isActive;

                  return [
                    'rounded-full px-4 py-2 transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 focus:ring-offset-white active:scale-95 dark:focus:ring-emerald-300 dark:focus:ring-offset-[#0B0F19]',
                    itemIsActive
                      ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200/80 shadow-sm dark:bg-[#10B981]/10 dark:text-[#10B981] dark:ring-[#10B981]/30 dark:shadow-[0_0_24px_rgba(16,185,129,0.16)]'
                      : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-gray-200 dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981]',
                  ].join(' ');
                }}
              >
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="flex items-center justify-start gap-2 lg:justify-end">
            {canSeeMessaging ? <MessagesBell /> : null}
            {isAuthenticated ? <NotificationBell /> : null}
            {isAuthenticated ? (
              <NavLink
                to="/profile"
                className="inline-flex min-w-0 items-center gap-2 rounded-full border border-slate-200/80 bg-white px-3 py-2 text-sm font-semibold text-slate-800 shadow-sm transition hover:bg-slate-50 hover:text-slate-950 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 focus:ring-offset-white dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08)] dark:hover:bg-white/10 dark:hover:text-white dark:focus:ring-emerald-300 dark:focus:ring-offset-[#0B0F19]"
                aria-label={`Open profile for ${accountLabel}`}
              >
                <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-[#10B981]/10 dark:text-[#10B981]">
                  <UserCircle className="h-5 w-5" aria-hidden="true" />
                </span>
                <span className="max-w-[12rem] truncate">{accountLabel}</span>
              </NavLink>
            ) : (
              <button
                type="button"
                onClick={() => navigate('/login')}
                className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-emerald-600 focus:outline-none focus:ring-2 focus:ring-emerald-600 focus:ring-offset-2 focus:ring-offset-white active:scale-95 dark:bg-[#10B981] dark:text-[#0B0F19] dark:shadow-[0_16px_42px_rgba(16,185,129,0.22)] dark:hover:bg-[#00E676] dark:focus:ring-[#10B981] dark:focus:ring-offset-[#0B0F19]"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                Login
              </button>
            )}
          </div>
        </div>
      </div>
      {canSeeAdminSection ? (
        <div className="border-b border-slate-200/70 bg-white/90 backdrop-blur-xl dark:border-white/10 dark:bg-[#0B0F19]">
          <div className="mx-auto flex max-w-7xl items-center px-4 py-1.5 sm:px-6 lg:px-8">
            <details className="group relative inline-block">
              <summary className="inline-flex cursor-pointer list-none items-center gap-2 rounded-lg px-3 py-1.5 text-xs font-semibold text-slate-600 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981] [&::-webkit-details-marker]:hidden">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                Workspace tools
                <ChevronDown className="h-3.5 w-3.5 transition group-open:rotate-180" aria-hidden="true" />
              </summary>
              <div className="absolute left-0 mt-2 grid min-w-64 gap-1 rounded-lg border border-slate-200/80 bg-white p-2 text-xs font-semibold text-slate-700 shadow-[0_24px_70px_rgba(15,23,42,0.14)] dark:border-white/10 dark:bg-[#161F30] dark:text-slate-200 dark:shadow-[0_28px_80px_rgba(0,0,0,0.42)]">
                <span className="inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981]">
                  <BookOpen className="h-4 w-4" aria-hidden="true" />
                  Admissions
                </span>
                <span className="inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981]">
                  <LayoutDashboard className="h-4 w-4" aria-hidden="true" />
                  Programme CMS
                </span>
                <span className="inline-flex items-center gap-2 rounded-md px-3 py-2 hover:bg-emerald-50 hover:text-emerald-700 dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981]">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  Verified LMS access
                </span>
              </div>
            </details>
          </div>
        </div>
      ) : null}
    </header>
  );
}

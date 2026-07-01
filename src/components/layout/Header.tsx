import { GraduationCap, LogIn, LogOut, Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHome } from '../../lib/auth/roles';

const navItems = [
  { label: 'Home', href: '/' },
  { label: 'Programmes', href: '/programmes' },
  { label: 'Apply', href: '/apply/pgd-technology-management' },
  { label: 'Applicant', href: '/applicant' },
  { label: 'Admin', href: '/admin' },
  { label: 'LMS', href: '/lms' },
];

export function Header() {
  const { isAuthenticated, loading, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const [isDarkMode, setIsDarkMode] = useState(() => localStorage.getItem('theme') === 'dark');

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem('theme', isDarkMode ? 'dark' : 'light');
  }, [isDarkMode]);

  async function handleLogout() {
    await signOut();
    navigate('/', { replace: true });
  }

  return (
    <>
      <header className="sticky top-0 z-50">
        <div className="border-b border-white/30 bg-white/30 px-4 py-2 text-center text-xs font-semibold text-emerald-900 backdrop-blur-xl dark:border-slate-700/40 dark:bg-slate-900/40 dark:text-emerald-300 sm:text-sm">
          Secure LMS access after verified tuition payment
        </div>
        <div className="border-b border-white/50 bg-white/40 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl md:backdrop-blur-2xl dark:border-slate-700/50 dark:bg-slate-900/40 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)]">
          <div className="mx-auto grid max-w-7xl gap-4 px-4 py-4 sm:px-6 lg:grid-cols-[1fr_auto_1fr] lg:items-center lg:px-8">
            <NavLink to="/" className="flex items-center gap-3 justify-self-start">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-emerald-700 text-white shadow-sm dark:bg-emerald-600">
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
            </NavLink>

            <nav className="flex flex-wrap items-center gap-1 justify-self-center text-sm font-semibold">
              {navItems.map((item) => (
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
                    to={getRoleHome(profile?.role)}
                    className="rounded-full border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 transition-all duration-200 hover:border-emerald-300 hover:bg-emerald-50 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:border-slate-700 dark:text-slate-300 dark:hover:border-emerald-500/50 dark:hover:bg-emerald-500/10 dark:hover:text-emerald-300 dark:focus:ring-offset-slate-900"
                  >
                    {profile?.role ?? 'Account'}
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
      </header>
      <button
        type="button"
        aria-label={isDarkMode ? 'Switch to light mode' : 'Switch to dark mode'}
        aria-pressed={isDarkMode}
        onClick={() => setIsDarkMode((current) => !current)}
        className="fixed bottom-8 right-8 z-50 cursor-pointer rounded-full border border-white/50 bg-white/40 p-3 text-slate-600 shadow-[0_8px_30px_rgb(0,0,0,0.04)] backdrop-blur-xl transition-all duration-200 hover:scale-105 hover:bg-white/60 focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:border-slate-700/50 dark:bg-slate-900/40 dark:text-slate-300 dark:shadow-[0_8px_30px_rgb(0,0,0,0.2)] dark:hover:bg-slate-800/50 dark:focus:ring-offset-slate-900 md:backdrop-blur-2xl"
      >
        {isDarkMode ? (
          <Sun className="h-5 w-5" aria-hidden="true" />
        ) : (
          <Moon className="h-5 w-5" aria-hidden="true" />
        )}
      </button>
    </>
  );
}

import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import { ThemeToggle } from './ThemeToggle';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-gradient-to-br from-slate-50 via-emerald-50/50 to-slate-100 bg-fixed text-slate-900 dark:bg-slate-950 dark:bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] dark:from-slate-900 dark:via-emerald-950/20 dark:to-slate-950 dark:text-slate-300">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ThemeToggle />
    </div>
  );
}

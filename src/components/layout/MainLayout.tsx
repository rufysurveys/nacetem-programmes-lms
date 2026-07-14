import { Outlet } from 'react-router-dom';
import { Footer } from './Footer';
import { Header } from './Header';
import { ThemeToggle } from './ThemeToggle';

export function MainLayout() {
  return (
    <div className="flex min-h-screen flex-col bg-[#f6f7f9] text-slate-900 dark:bg-[#0B0F19] dark:text-slate-200">
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
      <ThemeToggle />
    </div>
  );
}

import { Moon, Sun } from 'lucide-react';
import { useEffect, useState } from 'react';

type Theme = 'light' | 'dark';

const storageKey = 'theme';

function getInitialTheme(): Theme {
  const savedTheme = localStorage.getItem(storageKey);

  if (savedTheme === 'light' || savedTheme === 'dark') {
    return savedTheme;
  }

  return window.matchMedia('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const isDarkMode = theme === 'dark';
  const nextThemeLabel = isDarkMode ? 'Switch to light mode' : 'Switch to dark mode';

  useEffect(() => {
    document.documentElement.classList.toggle('dark', isDarkMode);
    localStorage.setItem(storageKey, theme);
  }, [isDarkMode, theme]);

  return (
    <button
      type="button"
      aria-label={nextThemeLabel}
      aria-pressed={isDarkMode}
      title={nextThemeLabel}
      onClick={() => setTheme((currentTheme) => (currentTheme === 'dark' ? 'light' : 'dark'))}
      className="fixed bottom-6 right-6 z-[60] grid h-14 w-14 place-items-center rounded-full border border-white/70 bg-white/85 text-amber-500 shadow-[0_18px_45px_rgba(15,23,42,0.18)] backdrop-blur-xl transition-all duration-200 hover:-translate-y-1 hover:scale-105 hover:bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:ring-offset-2 active:scale-95 dark:border-slate-700/70 dark:bg-slate-900/85 dark:text-sky-200 dark:shadow-[0_18px_45px_rgba(0,0,0,0.35)] dark:hover:bg-slate-800 dark:focus:ring-offset-slate-950"
    >
      {isDarkMode ? (
        <Sun className="h-6 w-6" aria-hidden="true" />
      ) : (
        <Moon className="h-6 w-6" aria-hidden="true" />
      )}
    </button>
  );
}

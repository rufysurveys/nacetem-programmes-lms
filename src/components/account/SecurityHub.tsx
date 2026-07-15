import { Laptop, LogOut, MapPin, ShieldCheck, ShieldOff, Smartphone } from 'lucide-react';
import { useState } from 'react';

type Session = {
  id: string;
  device: string;
  location: string;
  ip: string;
  activity: string;
  current?: boolean;
  kind: 'desktop' | 'mobile';
};

const initialSessions: Session[] = [
  { id: 'current', device: 'Chrome on Windows', location: 'Abuja, Nigeria', ip: '192.168.1.1', activity: 'Active now', current: true, kind: 'desktop' },
  { id: 'mobile', device: 'Safari on iPhone', location: 'Lagos, Nigeria', ip: '102.89.44.18', activity: 'Logged in 2 hours ago', kind: 'mobile' },
  { id: 'laptop', device: 'Chrome on macOS', location: 'Ile-Ife, Nigeria', ip: '105.112.31.7', activity: 'Logged in yesterday', kind: 'desktop' },
];

function SessionCard({ session }: { session: Session }) {
  const Icon = session.kind === 'mobile' ? Smartphone : Laptop;
  return (
    <li className="flex items-start gap-3 rounded-lg border border-slate-200/80 p-4 dark:border-white/10">
      <span className="grid h-10 w-10 shrink-0 place-items-center rounded-lg bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-200"><Icon className="h-5 w-5" aria-hidden="true" /></span>
      <div className="min-w-0 flex-1">
        <div className="flex flex-wrap items-center gap-2"><p className="font-semibold text-slate-900 dark:text-white">{session.device}</p>{session.current ? <span className="rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-semibold text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200">This device</span> : null}</div>
        <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400"><MapPin className="h-3.5 w-3.5" />{session.location} • {session.ip}</p>
        <p className={`mt-2 text-xs font-semibold ${session.current ? 'text-emerald-700 dark:text-emerald-300' : 'text-slate-500 dark:text-slate-400'}`}>{session.activity}</p>
      </div>
    </li>
  );
}

export function SecurityHub() {
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);
  const [sessions, setSessions] = useState(initialSessions);
  const [notice, setNotice] = useState<string | null>(null);

  function toggleTwoFactor() {
    setTwoFactorEnabled((enabled) => !enabled);
    setNotice('Security preference updated locally. API integration is pending.');
  }

  function logoutOtherSessions() {
    setSessions((current) => current.filter((session) => session.current));
    setNotice('All other mock sessions have been logged out.');
  }

  return (
    <section className="border-t border-slate-100 p-6 dark:border-white/[0.06]">
      <div className="flex items-center gap-3">
        <span className="grid h-10 w-10 place-items-center rounded-lg bg-slate-100 text-slate-700 dark:bg-white/[0.06] dark:text-slate-200"><ShieldCheck className="h-5 w-5" /></span>
        <div><h2 className="text-lg font-semibold text-slate-950 dark:text-white">Security Hub</h2><p className="text-sm text-slate-500 dark:text-slate-400">Protect your account and review active access.</p></div>
      </div>

      <div className="mt-5 flex flex-col gap-4 rounded-lg border border-slate-200/80 p-4 sm:flex-row sm:items-center sm:justify-between dark:border-white/10">
        <div className="flex items-start gap-3">
          {twoFactorEnabled ? <ShieldCheck className="mt-0.5 h-5 w-5 text-emerald-600" /> : <ShieldOff className="mt-0.5 h-5 w-5 text-amber-600" />}
          <div><p className="font-semibold text-slate-900 dark:text-white">Two-factor authentication</p><p className="text-sm text-slate-500 dark:text-slate-400">Require a second verification step when signing in.</p><p className={`mt-1 text-xs font-bold ${twoFactorEnabled ? 'text-emerald-700 dark:text-emerald-300' : 'text-amber-700 dark:text-amber-300'}`}>{twoFactorEnabled ? '2FA Ready' : 'Not Protected'}</p></div>
        </div>
        <button type="button" role="switch" aria-checked={twoFactorEnabled} onClick={toggleTwoFactor} className={`relative h-7 w-12 shrink-0 rounded-full transition focus:outline-none focus:ring-4 focus:ring-emerald-100 dark:focus:ring-emerald-400/20 ${twoFactorEnabled ? 'bg-emerald-600 dark:bg-emerald-500 dark:shadow-[0_0_18px_rgba(16,185,129,0.38)]' : 'bg-slate-300 dark:bg-slate-700'}`}><span className={`absolute top-1 h-5 w-5 rounded-full bg-white shadow transition ${twoFactorEnabled ? 'left-6' : 'left-1'}`} /><span className="sr-only">Toggle two-factor authentication</span></button>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-3"><div><h3 className="font-semibold text-slate-950 dark:text-white">Active sessions</h3><p className="text-sm text-slate-500 dark:text-slate-400">Devices currently signed in to this account.</p></div><button type="button" onClick={logoutOtherSessions} disabled={sessions.length <= 1} className="inline-flex h-10 items-center gap-2 rounded-md border border-red-200 bg-white px-4 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-red-300/20 dark:bg-transparent dark:text-red-200 dark:hover:bg-red-400/10"><LogOut className="h-4 w-4" />Log Out of All Other Sessions</button></div>
      <ul className="mt-4 grid gap-3">{sessions.map((session) => <SessionCard key={session.id} session={session} />)}</ul>
      {notice ? <p className="mt-4 rounded-md bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600 dark:bg-white/[0.04] dark:text-slate-300" role="status">{notice}</p> : null}
    </section>
  );
}

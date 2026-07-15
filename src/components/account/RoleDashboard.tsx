import {
  Activity,
  BadgeCheck,
  BookOpenCheck,
  Clock3,
  GraduationCap,
  ShieldCheck,
} from 'lucide-react';
import type { Profile, UserRole } from '../../types/auth';

type AuditEntry = {
  id: string;
  action: string;
  area: string;
  timestamp: string;
};

const auditEntries: AuditEntry[] = [
  { id: '1', action: 'Updated programme fee for Technology Management', area: 'Programme CMS', timestamp: 'Today, 10:42 AM' },
  { id: '2', action: 'Approved application NAC/APP/2026/0142', area: 'Admissions', timestamp: 'Yesterday, 4:18 PM' },
  { id: '3', action: 'Published Module 4 learning materials', area: 'LMS', timestamp: '12 Jul 2026, 1:05 PM' },
  { id: '4', action: 'Verified tuition payment NAC/PAY/8821', area: 'Finance', timestamp: '11 Jul 2026, 9:30 AM' },
  { id: '5', action: 'Updated instructor access permissions', area: 'Access control', timestamp: '10 Jul 2026, 3:47 PM' },
];

const permissionsByRole: Partial<Record<UserRole, string[]>> = {
  super_admin: ['Super Administrator', 'Finance Admin', 'Content Creator', 'Admissions Reviewer'],
  admin: ['Finance Admin', 'Content Creator', 'Admissions Reviewer'],
  admissions_officer: ['Admissions Reviewer', 'Applicant Records'],
  finance_officer: ['Finance Admin', 'Payment Verification'],
  instructor: ['Content Creator', 'Course Instructor'],
};

const administrativeRoles: UserRole[] = [
  'admin',
  'super_admin',
  'admissions_officer',
  'finance_officer',
  'instructor',
];

function AuditLogItem({ entry }: { entry: AuditEntry }) {
  return (
    <li className="relative flex gap-3 pb-5 last:pb-0">
      <span className="absolute bottom-0 left-[0.4375rem] top-5 w-px bg-slate-200 last:hidden dark:bg-white/10" />
      <span className="relative mt-1.5 h-3.5 w-3.5 shrink-0 rounded-full border-2 border-white bg-emerald-500 ring-2 ring-emerald-100 dark:border-[#161F30] dark:ring-emerald-400/20" />
      <div className="min-w-0">
        <p className="text-sm font-semibold leading-6 text-slate-800 dark:text-slate-100">{entry.action}</p>
        <p className="mt-1 flex flex-wrap items-center gap-x-2 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
          <span>{entry.area}</span>
          <span aria-hidden="true">•</span>
          <span>{entry.timestamp}</span>
        </p>
      </div>
    </li>
  );
}

function AdminDashboard({ role }: { role: UserRole }) {
  const permissions = permissionsByRole[role] ?? ['Workspace User'];

  return (
    <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
      <section className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/[0.06] dark:bg-[#161F30]">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-violet-50 text-violet-700 dark:bg-emerald-400/10 dark:text-emerald-300">
            <ShieldCheck className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold text-slate-950 dark:text-white">Administrative access</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Assigned permissions for this account.</p>
          </div>
        </div>
        <div className="mt-5 flex flex-wrap gap-2">
          {permissions.map((permission) => (
            <span key={permission} className="inline-flex items-center gap-1.5 rounded-full bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-800 ring-1 ring-violet-200/80 dark:bg-emerald-400/10 dark:text-emerald-300 dark:ring-emerald-300/20">
              <BadgeCheck className="h-3.5 w-3.5" aria-hidden="true" />
              {permission}
            </span>
          ))}
        </div>
      </section>

      <section className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/[0.06] dark:bg-[#161F30]">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200">
            <Activity className="h-5 w-5" aria-hidden="true" />
          </span>
          <div>
            <h2 className="font-semibold text-slate-950 dark:text-white">Activity Audit Log</h2>
            <p className="text-sm text-slate-500 dark:text-slate-400">Recent administrative actions across the academy.</p>
          </div>
        </div>
        <ol className="mt-5 max-h-64 overflow-y-auto pr-3">
          {auditEntries.map((entry) => <AuditLogItem key={entry.id} entry={entry} />)}
        </ol>
      </section>
    </div>
  );
}

function MockQrCode() {
  const cells = [0, 1, 3, 4, 6, 8, 10, 12, 13, 15, 16, 17, 19, 21, 22, 24, 26, 28, 30, 31, 33, 35, 37, 38, 40, 41, 43, 45, 47, 48];
  return (
    <div className="grid h-20 w-20 grid-cols-7 gap-0.5 rounded-md bg-white p-2" aria-label="Mock student verification QR code">
      {Array.from({ length: 49 }, (_, index) => (
        <span key={index} className={cells.includes(index) ? 'bg-slate-950' : 'bg-white'} />
      ))}
    </div>
  );
}

function StudentDashboard({ profile, initials }: { profile: Profile; initials: string }) {
  const studentId = `NDA-${new Date(profile.created_at).getFullYear()}-${profile.id.slice(0, 6).toUpperCase()}`;

  return (
    <div className="grid gap-6 lg:grid-cols-[0.9fr_1.1fr]">
      <section className="rounded-xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/[0.06] dark:bg-[#161F30]">
        <div className="flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-lg bg-emerald-50 text-emerald-700 dark:bg-emerald-400/10 dark:text-emerald-200"><GraduationCap className="h-5 w-5" /></span>
          <div><h2 className="font-semibold text-slate-950 dark:text-white">Academic progress</h2><p className="text-sm text-slate-500 dark:text-slate-400">Your current learning snapshot.</p></div>
        </div>
        <div className="mt-5 grid grid-cols-2 gap-3">
          <div className="rounded-lg bg-slate-50 p-4 dark:bg-white/[0.04]"><BookOpenCheck className="h-5 w-5 text-emerald-600" /><p className="mt-3 text-2xl font-bold text-slate-950 dark:text-white">2</p><p className="text-xs font-medium text-slate-500">Courses in progress</p></div>
          <div className="rounded-lg bg-slate-50 p-4 dark:bg-white/[0.04]"><Clock3 className="h-5 w-5 text-violet-600" /><p className="mt-3 text-2xl font-bold text-slate-950 dark:text-white">68%</p><p className="text-xs font-medium text-slate-500">Completion rate</p></div>
        </div>
        <div className="mt-5 h-2 overflow-hidden rounded-full bg-slate-100 dark:bg-white/10"><div className="h-full w-[68%] rounded-full bg-emerald-600" /></div>
      </section>

      <section className="overflow-hidden rounded-xl bg-gradient-to-br from-emerald-950 via-emerald-900 to-slate-950 p-6 text-white shadow-lg">
        <div className="flex items-start justify-between gap-4">
          <div><p className="text-xs font-semibold uppercase tracking-[0.18em] text-emerald-200">NACETEM Digital Academy</p><p className="mt-1 text-sm text-white/65">Digital Student ID</p></div>
          <img src="/images/nda-icon-transparent.png" alt="" className="h-10 w-auto rounded bg-white p-1" />
        </div>
        <div className="mt-8 flex items-end justify-between gap-4">
          <div className="flex min-w-0 items-center gap-4">
            <span className="grid h-16 w-16 shrink-0 place-items-center rounded-full border-2 border-white/30 bg-white/10 text-xl font-bold">{initials}</span>
            <div className="min-w-0"><p className="truncate text-lg font-bold">{profile.full_name || profile.email}</p><p className="mt-1 text-xs text-emerald-100">Student ID</p><p className="font-mono text-sm font-semibold tracking-wide">{studentId}</p></div>
          </div>
          <MockQrCode />
        </div>
      </section>
    </div>
  );
}

export function RoleDashboard({ profile, initials }: { profile: Profile; initials: string }) {
  return administrativeRoles.includes(profile.role)
    ? <AdminDashboard role={profile.role} />
    : <StudentDashboard profile={profile} initials={initials} />;
}

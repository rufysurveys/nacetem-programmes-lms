import { ArrowRight, LogOut, Mail, ShieldCheck, UserRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHome } from '../../lib/auth/roles';

function formatRole(role?: string | null) {
  return role ? role.replace(/_/g, ' ') : 'account';
}

export function ProfilePage() {
  const { loading, profile, signOut } = useAuth();
  const navigate = useNavigate();
  const accountName = profile?.full_name || profile?.email || 'there';
  const roleHome = getRoleHome(profile?.role);

  async function handleLogout() {
    await signOut();
    navigate('/', { replace: true });
  }

  return (
    <PageShell
      eyebrow="Profile"
      title={`Hello, ${accountName}`}
      description="Manage your account identity and continue to the workspace connected to your role."
      align="center"
    >
      <section className="w-full -translate-y-1 rounded border border-slate-200 bg-white p-6 text-left shadow-[0_24px_70px_rgba(15,23,42,0.12)]">
        {!profile ? (
          <Alert tone="error">Your profile could not be loaded.</Alert>
        ) : (
          <div className="space-y-6">
            <div className="flex items-start gap-4">
              <span className="grid h-14 w-14 shrink-0 place-items-center rounded bg-brand-50 text-brand-700">
                <UserRound className="h-7 w-7" aria-hidden="true" />
              </span>
              <div>
                <h2 className="text-xl font-bold text-slate-950">{accountName}</h2>
                <p className="mt-1 text-sm capitalize text-slate-500">{formatRole(profile.role)}</p>
              </div>
            </div>

            <div className="grid gap-3 border-y border-slate-100 py-5">
              <div className="flex items-center gap-3 rounded border border-slate-100 bg-slate-50 px-4 py-3">
                <Mail className="h-5 w-5 text-brand-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Email
                  </p>
                  <p className="text-sm font-semibold text-slate-800">{profile.email}</p>
                </div>
              </div>
              <div className="flex items-center gap-3 rounded border border-slate-100 bg-slate-50 px-4 py-3">
                <ShieldCheck className="h-5 w-5 text-brand-700" aria-hidden="true" />
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                    Access role
                  </p>
                  <p className="text-sm font-semibold capitalize text-slate-800">
                    {formatRole(profile.role)}
                  </p>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-3">
              <Link
                to={roleHome}
                className="inline-flex items-center justify-center gap-2 rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
              >
                Go to workspace
                <ArrowRight className="h-4 w-4" aria-hidden="true" />
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                disabled={loading}
                className="inline-flex items-center justify-center gap-2 rounded border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                Logout
              </button>
            </div>
          </div>
        )}
      </section>
    </PageShell>
  );
}

import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHome } from '../../lib/auth/roles';

export function LoginPage() {
  const navigate = useNavigate();
  const { error: authError, isAuthenticated, loading, profile, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  useEffect(() => {
    if (isAuthenticated && profile) {
      navigate(getRoleHome(profile.role), { replace: true });
    }
  }, [isAuthenticated, navigate, profile]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setFormError(null);
    setSubmitting(true);

    try {
      await signIn(email.trim(), password);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : 'Unable to sign in.');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <PageShell
      eyebrow="Authentication"
      title="Login"
      description="Sign in to continue to your applicant, student, or admin workspace."
      align="center"
    >
      <form
        onSubmit={handleSubmit}
        className="w-full -translate-y-1 rounded border border-slate-200 bg-white p-6 text-left shadow-[0_24px_70px_rgba(15,23,42,0.12)]"
      >
        <div className="space-y-5">
          {authError ? <Alert tone="error">{authError}</Alert> : null}
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Email address</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              placeholder="you@example.com"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              required
              minLength={6}
              className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              placeholder="Enter your password"
            />
          </label>

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>

          <p className="text-sm text-slate-600">
            New application?{' '}
            <Link to="/register" className="font-semibold text-brand-700 hover:text-brand-600">
              Create an account
            </Link>
          </p>
        </div>
      </form>
    </PageShell>
  );
}

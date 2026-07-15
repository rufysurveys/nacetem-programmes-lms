import { ArrowRight, Eye, EyeOff } from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CourseAccessGuideModal } from '../../components/auth/CourseAccessGuideModal';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHome } from '../../lib/auth/roles';

export function LoginPage() {
  const navigate = useNavigate();
  const { error: authError, isAuthenticated, loading, profile, signIn } = useAuth();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState<'users' | 'applicants'>('users');
  const [isGuideOpen, setIsGuideOpen] = useState(false);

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
      description="Select your workspace to continue."
      align="center"
    >
      <div className="w-full -translate-y-1 overflow-hidden rounded-2xl border border-slate-200 bg-white text-left shadow-[0_24px_70px_rgba(15,23,42,0.12)] dark:border-slate-700 dark:bg-slate-900 dark:shadow-[0_24px_70px_rgba(0,0,0,0.35)]">
        <div className="grid grid-cols-2 border-b border-slate-200 bg-slate-50/80 p-1.5 dark:border-slate-700 dark:bg-slate-950/50" role="tablist" aria-label="Choose your workspace">
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'users'}
            onClick={() => setActiveTab('users')}
            className={`rounded-lg px-3 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900 ${
              activeTab === 'users'
                ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-800 dark:text-emerald-300'
                : 'text-slate-500 hover:bg-white/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
            }`}
          >
            Students &amp; Admins
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === 'applicants'}
            onClick={() => setActiveTab('applicants')}
            className={`rounded-lg px-3 py-3 text-sm font-semibold transition-all duration-200 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-1 dark:focus:ring-offset-slate-900 ${
              activeTab === 'applicants'
                ? 'bg-white text-brand-700 shadow-sm dark:bg-slate-800 dark:text-emerald-300'
                : 'text-slate-500 hover:bg-white/70 hover:text-slate-800 dark:text-slate-400 dark:hover:bg-slate-800/60 dark:hover:text-slate-100'
            }`}
          >
            New Applicants
          </button>
        </div>

        {activeTab === 'users' ? (
          <form onSubmit={handleSubmit} className="space-y-5 p-6" role="tabpanel">
          {authError ? <Alert tone="error">{authError}</Alert> : null}
          {formError ? <Alert tone="error">{formError}</Alert> : null}

          <label className="block">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Email address
            </span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              required
              className="mt-2 w-full rounded-lg border border-slate-300 bg-white px-4 py-3.5 text-sm text-slate-950 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-brand-500 dark:focus:ring-brand-500/20"
              placeholder="you@example.com"
            />
          </label>

          <label className="block">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Password
            </span>
            <span className="relative mt-2 block">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                required
                minLength={6}
                className="w-full rounded-lg border border-slate-300 bg-white px-4 py-3.5 pr-12 text-sm text-slate-950 outline-none transition-all duration-200 placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:hover:border-slate-600 dark:focus:border-brand-500 dark:focus:ring-brand-500/20"
                placeholder="Enter your password"
              />
              <button
                type="button"
                onClick={() => setShowPassword((current) => !current)}
                className="no-hover-lift absolute right-3 top-2 inline-flex h-8 w-8 items-center justify-center rounded text-slate-500 transition-colors duration-150 hover:bg-slate-100 hover:text-slate-700 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-slate-200"
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                aria-pressed={showPassword}
              >
                {showPassword ? (
                  <EyeOff className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <Eye className="h-4 w-4" aria-hidden="true" />
                )}
              </button>
            </span>
          </label>

          <button
            type="submit"
            disabled={submitting || loading}
            className="w-full rounded-lg bg-brand-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-600 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60 dark:focus:ring-brand-500/20"
          >
            {submitting ? 'Signing in...' : 'Login'}
          </button>

          <button
            type="button"
            onClick={() => setIsGuideOpen(true)}
            className="no-hover-lift mx-auto block text-sm font-medium text-slate-500 underline decoration-slate-300 underline-offset-4 transition-all duration-200 hover:text-brand-700 hover:decoration-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500 dark:text-slate-400 dark:decoration-slate-600 dark:hover:text-emerald-300 dark:hover:decoration-emerald-400"
          >
            Need help finding your courses?
          </button>
          </form>
        ) : (
          <div className="p-6 text-center sm:p-8" role="tabpanel">
            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-full bg-brand-50 text-brand-700 dark:bg-emerald-500/10 dark:text-emerald-300">
              <ArrowRight className="h-5 w-5" aria-hidden="true" />
            </div>
            <h2 className="mt-4 text-xl font-bold text-slate-950 dark:text-white">
              Ready to start or check your application?
            </h2>
            <p className="mx-auto mt-2 max-w-sm text-sm leading-6 text-slate-600 dark:text-slate-300">
              Create your applicant account to begin an application and follow its progress from one place.
            </p>
            <Link
              to="/register"
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-lg bg-brand-700 px-5 py-3.5 text-sm font-semibold text-white shadow-sm transition-all duration-200 hover:bg-brand-600 hover:shadow-md focus:outline-none focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-500/20"
            >
              Go to Applicant Portal
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </Link>
          </div>
        )}
      </div>

      <CourseAccessGuideModal isOpen={isGuideOpen} onClose={() => setIsGuideOpen(false)} />
    </PageShell>
  );
}

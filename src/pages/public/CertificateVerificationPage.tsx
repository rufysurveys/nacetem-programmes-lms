import type { FormEvent } from 'react';
import { useState } from 'react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { verifyCertificateCode } from '../../services/lms.service';
import type { LmsCertificate } from '../../types/lms';

export function CertificateVerificationPage() {
  const [code, setCode] = useState('');
  const [certificate, setCertificate] = useState<LmsCertificate | null>(null);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleVerify(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setChecking(true);
    setError(null);
    setCertificate(null);

    try {
      const result = await verifyCertificateCode(code.trim());

      if (!result) {
        setError('No certificate was found for this verification code.');
        return;
      }

      setCertificate(result);
    } catch (verifyError) {
      setError(verifyError instanceof Error ? verifyError.message : 'Unable to verify certificate.');
    } finally {
      setChecking(false);
    }
  }

  return (
    <PageShell
      eyebrow="Verification"
      title="Verify certificate"
      description="Enter a NACETEM certificate verification code to confirm an issued certificate."
      backLink={{ label: 'Back to Home', to: '/' }}
    >
      <div className="space-y-6">
        <form
          onSubmit={handleVerify}
          className="rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
        >
          <label className="block">
            <span className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Verification code
            </span>
            <input
              value={code}
              onChange={(event) => setCode(event.target.value)}
              required
              className="mt-2 w-full rounded border border-slate-300 bg-white px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-brand-500/20"
            />
          </label>
          <button
            type="submit"
            disabled={checking}
            className="mt-5 rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:opacity-60"
          >
            {checking ? 'Checking...' : 'Verify Certificate'}
          </button>
        </form>

        {error ? <Alert tone="error">{error}</Alert> : null}

        {certificate ? (
          <section className="rounded border border-emerald-100 bg-emerald-50 p-6 dark:border-emerald-500/20 dark:bg-emerald-500/10">
            <p className="text-sm font-semibold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
              Certificate verified
            </p>
            <h2 className="mt-2 text-2xl font-bold text-emerald-950 dark:text-white">
              {certificate.course?.title ?? 'Course'}
            </h2>
            <p className="mt-2 text-sm text-emerald-900/80 dark:text-emerald-50">
              Student: {certificate.student?.full_name ?? certificate.student?.email ?? 'Student'}
            </p>
            <p className="mt-1 text-sm text-emerald-900/80 dark:text-emerald-50">
              Certificate No: {certificate.certificate_number}
            </p>
            <p className="mt-1 text-sm text-emerald-900/80 dark:text-emerald-50">
              Issued: {new Date(certificate.issued_at).toLocaleDateString()}
            </p>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}

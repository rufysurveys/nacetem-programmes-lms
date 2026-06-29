import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatCurrency } from '../../lib/utils/format';
import { getTuitionPaymentByReference } from '../../services/enrollment.service';
import type { TuitionPaymentWithApplicant } from '../../types/enrollment';
import { useEffect, useState } from 'react';

export function TuitionReceiptPage() {
  const { reference } = useParams();
  const [payment, setPayment] = useState<TuitionPaymentWithApplicant | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!reference) {
      setLoading(false);
      setError('Payment reference is missing.');
      return;
    }

    const currentReference = reference;
    let mounted = true;

    async function loadReceipt() {
      setLoading(true);
      setError(null);

      try {
        const result = await getTuitionPaymentByReference(currentReference);

        if (mounted) {
          setPayment(result);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load receipt.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadReceipt();

    return () => {
      mounted = false;
    };
  }, [reference]);

  if (loading) {
    return <LoadingState title="Loading receipt" description="Fetching payment confirmation." />;
  }

  return (
    <PageShell
      eyebrow="Payment Confirmation"
      title="Tuition payment receipt"
      description="Confirmation for verified tuition payment and enrollment activation."
    >
      {error ? <Alert tone="error">{error}</Alert> : null}

      {!payment ? (
        <section className="mt-6 rounded border border-slate-200 bg-white p-6 shadow-soft">
          <h2 className="text-xl font-bold text-slate-950">Receipt not found</h2>
          <p className="mt-2 text-sm text-slate-600">
            We could not find a tuition payment for this reference.
          </p>
        </section>
      ) : (
        <section className="mt-6 rounded border border-slate-200 bg-white p-6 shadow-soft">
          <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 sm:flex-row sm:items-start sm:justify-between">
            <div>
              <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
                {payment.status === 'paid' ? 'Payment Verified' : 'Payment Status'}
              </p>
              <h2 className="mt-2 text-2xl font-bold text-slate-950">
                {payment.programme_title}
              </h2>
            </div>
            <span className="rounded bg-emerald-50 px-4 py-2 text-sm font-semibold text-emerald-700">
              {payment.status.toUpperCase()}
            </span>
          </div>

          <div className="mt-5 grid gap-4 md:grid-cols-2">
            <div className="rounded bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Amount
              </p>
              <p className="mt-1 text-lg font-bold text-slate-950">
                {formatCurrency(payment.amount)}
              </p>
            </div>
            <div className="rounded bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Reference
              </p>
              <p className="mt-1 break-all text-sm font-bold text-slate-950">
                {payment.reference}
              </p>
            </div>
            <div className="rounded bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Verified At
              </p>
              <p className="mt-1 text-sm font-bold text-slate-950">
                {payment.verified_at ? new Date(payment.verified_at).toLocaleString() : 'Pending'}
              </p>
            </div>
            <div className="rounded bg-slate-50 p-4">
              <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Enrollment
              </p>
              <p className="mt-1 text-sm font-bold text-slate-950">
                {payment.enrollment?.lms_access_granted ? 'LMS access granted' : 'Pending'}
              </p>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap gap-3">
            <Link
              to="/applicant"
              className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              Applicant Dashboard
            </Link>
            <Link
              to="/lms"
              className="rounded border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Go to LMS
            </Link>
          </div>
        </section>
      )}
    </PageShell>
  );
}

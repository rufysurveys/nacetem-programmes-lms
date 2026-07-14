import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { formatCurrency } from '../../lib/utils/format';
import { getFinanceTuitionPayments } from '../../services/enrollment.service';
import type { ApplicationPaymentStatus } from '../../types/application';
import type { TuitionPaymentWithApplicant } from '../../types/enrollment';
import { useEffect, useMemo, useState } from 'react';

const paymentLabels: Record<ApplicationPaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
};

function paymentTone(status: ApplicationPaymentStatus) {
  if (status === 'paid') {
    return 'bg-emerald-50 text-emerald-700';
  }

  if (status === 'failed') {
    return 'bg-red-50 text-red-700';
  }

  if (status === 'pending') {
    return 'bg-amber-50 text-amber-700';
  }

  return 'bg-slate-100 text-slate-700';
}

export function FinancePaymentsPage() {
  const [payments, setPayments] = useState<TuitionPaymentWithApplicant[]>([]);
  const [status, setStatus] = useState<ApplicationPaymentStatus | 'all'>('all');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadPayments() {
      setLoading(true);
      setError(null);

      try {
        const result = await getFinanceTuitionPayments();

        if (mounted) {
          setPayments(result);
        }
      } catch (loadError) {
        if (mounted) {
          setError(
            loadError instanceof Error ? loadError.message : 'Unable to load tuition payments.',
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadPayments();

    return () => {
      mounted = false;
    };
  }, []);

  const filteredPayments = useMemo(
    () => payments.filter((payment) => status === 'all' || payment.status === status),
    [payments, status],
  );

  if (loading) {
    return <LoadingState title="Loading finance" description="Fetching tuition payments." />;
  }

  return (
    <PageShell
      eyebrow="Finance"
      title="Tuition payments"
      description="Finance officers can view tuition payment status, references, and enrollment confirmation."
      backLink={{ label: 'Back to Admin Dashboard', to: '/admin' }}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        <section className="rounded border border-gray-200 bg-white p-5 shadow-soft transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800">
          <label className="block max-w-xs">
            <span className="text-xs font-semibold uppercase tracking-wide text-slate-500 transition-colors duration-300 dark:text-slate-400">
              Payment status
            </span>
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value as ApplicationPaymentStatus | 'all')}
              className="mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 transition-colors duration-300 dark:border-slate-600 dark:bg-slate-900 dark:text-slate-100"
            >
              <option value="all">All statuses</option>
              {Object.entries(paymentLabels).map(([value, label]) => (
                <option key={value} value={value}>
                  {label}
                </option>
              ))}
            </select>
          </label>
        </section>

        {filteredPayments.length === 0 ? (
          <section className="rounded border border-gray-200 bg-white p-6 shadow-soft transition-colors duration-300 dark:border-slate-700 dark:bg-slate-800">
            <h2 className="text-xl font-bold text-gray-900 transition-colors duration-300 dark:text-gray-100">No tuition payments found</h2>
            <p className="mt-2 text-sm text-slate-600 transition-colors duration-300 dark:text-gray-400">
              Verified and pending tuition payments will appear here.
            </p>
          </section>
        ) : (
          <div className="overflow-hidden rounded border border-slate-200 bg-white shadow-soft">
            <div className="grid min-w-[900px] grid-cols-[1.2fr_1.2fr_0.8fr_0.8fr_1fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>Applicant</span>
              <span>Programme</span>
              <span>Amount</span>
              <span>Status</span>
              <span>Reference</span>
            </div>
            <div className="divide-y divide-slate-200 overflow-x-auto">
              {filteredPayments.map((payment) => (
                <article
                  key={payment.id}
                  className="grid min-w-[900px] grid-cols-[1.2fr_1.2fr_0.8fr_0.8fr_1fr] gap-4 px-5 py-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-950">
                      {payment.applicant?.full_name ?? payment.applicant?.email ?? 'Applicant'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{payment.applicant?.email}</p>
                  </div>
                  <p className="font-medium text-slate-700">{payment.programme_title}</p>
                  <p className="font-semibold text-slate-950">{formatCurrency(payment.amount)}</p>
                  <span
                    className={[
                      'inline-flex h-fit w-fit rounded px-3 py-1 text-xs font-semibold',
                      paymentTone(payment.status),
                    ].join(' ')}
                  >
                    {paymentLabels[payment.status]}
                  </span>
                  <p className="break-all text-xs font-semibold text-slate-600">
                    {payment.reference}
                  </p>
                </article>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageShell>
  );
}

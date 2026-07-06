import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useApplicantApplications } from '../../hooks/useApplications';
import { formatCurrency } from '../../lib/utils/format';
import type { ApplicationPaymentStatus, ApplicationStatus } from '../../types/application';

const statusLabels: Record<ApplicationStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under review',
  accepted: 'Accepted',
  rejected: 'Rejected',
  correction_requested: 'Correction requested',
  on_hold: 'On hold',
};

const paymentLabels: Record<ApplicationPaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending: 'Pending verification',
  paid: 'Paid',
  failed: 'Failed',
};

function statusTone(status: ApplicationStatus) {
  if (status === 'submitted' || status === 'under_review' || status === 'accepted') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300';
  }

  if (status === 'rejected') {
    return 'bg-red-50 text-red-700 border-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300';
  }

  if (status === 'correction_requested' || status === 'on_hold') {
    return 'bg-amber-50 text-amber-700 border-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300';
  }

  return 'bg-slate-100 text-slate-700 border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
}

function paymentTone(status: ApplicationPaymentStatus) {
  if (status === 'paid') {
    return 'bg-emerald-50 text-emerald-700 border-emerald-100 dark:border-emerald-500/30 dark:bg-emerald-500/10 dark:text-emerald-300';
  }

  if (status === 'failed') {
    return 'bg-red-50 text-red-700 border-red-100 dark:border-red-500/30 dark:bg-red-500/10 dark:text-red-300';
  }

  if (status === 'pending') {
    return 'bg-amber-50 text-amber-700 border-amber-100 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-300';
  }

  return 'bg-slate-100 text-slate-700 border-slate-200 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300';
}

export function ApplicantDashboardPage() {
  const { data: applications, error, loading, refresh } = useApplicantApplications();

  if (loading) {
    return <LoadingState title="Loading dashboard" description="Fetching your applications." />;
  }

  return (
    <PageShell
      eyebrow="Applicant"
      title="Applicant dashboard"
      description="Track your draft applications, fee payment status, and admissions processing updates."
    >
      <div className="space-y-6">
        <Alert>
          Applications are processed within 5 to 10 business days after successful application fee
          payment.
        </Alert>

        {error ? <Alert tone="error">{error}</Alert> : null}

        {applications.length === 0 ? (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]">
            <h2 className="text-xl font-bold text-slate-950 dark:text-white">
              No applications yet
            </h2>
            <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
              Choose a programme and start an application. Your application will begin as a draft.
            </p>
            <Link
              to="/programmes"
              className="mt-5 inline-flex rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              View programmes
            </Link>
          </section>
        ) : (
          <div className="grid gap-5">
            {applications.map((application) => (
              <article
                key={application.id}
                className="rounded border border-slate-200 bg-white p-6 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]"
              >
                <div className="flex flex-col gap-4 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-xl font-bold text-slate-950 dark:text-white">
                      {application.programme_title}
                    </h2>
                    <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
                      Application fee: {formatCurrency(application.application_fee)}
                    </p>
                    {application.payment_reference ? (
                      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                        Reference: {application.payment_reference}
                      </p>
                    ) : null}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <span
                      className={[
                        'rounded border px-3 py-2 text-xs font-semibold',
                        statusTone(application.status),
                      ].join(' ')}
                    >
                      {statusLabels[application.status]}
                    </span>
                    <span
                      className={[
                        'rounded border px-3 py-2 text-xs font-semibold',
                        paymentTone(application.payment_status),
                      ].join(' ')}
                    >
                      {paymentLabels[application.payment_status]}
                    </span>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 border-t border-slate-200 pt-5 dark:border-slate-800 md:grid-cols-3">
                  {application.status === 'accepted' ? (
                    <div className="rounded border border-emerald-100 bg-emerald-50 p-4 dark:border-emerald-500/30 dark:bg-emerald-500/10 md:col-span-3">
                      <p className="text-sm font-semibold text-emerald-800 dark:text-emerald-200">
                        Acceptance confirmed. Admissions has accepted your application. Complete
                        tuition payment to activate enrollment and LMS access.
                      </p>
                      <Link
                        to={`/enrollment/${application.id}`}
                        className="mt-3 inline-flex rounded bg-emerald-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-emerald-600"
                      >
                        Continue to Enrollment
                      </Link>
                    </div>
                  ) : null}
                  {application.status === 'correction_requested' ? (
                    <div className="rounded border border-amber-100 bg-amber-50 p-4 dark:border-amber-500/30 dark:bg-amber-500/10 md:col-span-3">
                      <p className="text-sm font-semibold text-amber-800 dark:text-amber-200">
                        Correction requested. Please watch for admissions instructions before the
                        next action.
                      </p>
                    </div>
                  ) : null}
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Documents
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {application.documents.length} uploaded
                    </p>
                  </div>
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">
                      Submitted
                    </p>
                    <p className="mt-1 text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {application.submitted_at
                        ? new Date(application.submitted_at).toLocaleDateString()
                        : 'Not submitted yet'}
                    </p>
                  </div>
                  <div className="flex items-end gap-3">
                    {application.status === 'draft' ? (
                      <Link
                        to={`/apply/${application.programme_slug}`}
                        className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
                      >
                        Continue Application
                      </Link>
                    ) : (
                      <button
                        type="button"
                        onClick={refresh}
                        className="rounded border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        Refresh Status
                      </button>
                    )}
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

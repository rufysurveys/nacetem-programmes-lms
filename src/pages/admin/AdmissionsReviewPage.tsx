import { FileText, RefreshCw } from 'lucide-react';
import type { FormEvent } from 'react';
import { useMemo, useState } from 'react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAdmissionsApplications } from '../../hooks/useAdmissionsApplications';
import { usePublishedProgrammes } from '../../hooks/useProgrammes';
import {
  addApplicationReviewNote,
  getApplicationDocumentUrl,
  type AdmissionsFilters,
  updateApplicationReviewStatus,
} from '../../services/admissions.service';
import { formatCurrency } from '../../lib/utils/format';
import type {
  AdmissionsApplication,
  ApplicationPaymentStatus,
  ApplicationStatus,
} from '../../types/application';

const reviewStatuses: Exclude<ApplicationStatus, 'draft'>[] = [
  'submitted',
  'under_review',
  'accepted',
  'rejected',
  'correction_requested',
  'on_hold',
];

const statusLabels: Record<ApplicationStatus, string> = {
  draft: 'Draft',
  submitted: 'Submitted',
  under_review: 'Under Review',
  accepted: 'Accepted',
  rejected: 'Rejected',
  correction_requested: 'Correction Requested',
  on_hold: 'On Hold',
};

const paymentLabels: Record<ApplicationPaymentStatus, string> = {
  unpaid: 'Unpaid',
  pending: 'Pending',
  paid: 'Paid',
  failed: 'Failed',
};

function formatDate(value: string | null) {
  return value ? new Date(value).toLocaleString() : 'Not available';
}

function applicantName(application: AdmissionsApplication) {
  const formName = [application.form_data.first_name, application.form_data.last_name]
    .filter(Boolean)
    .join(' ');

  return formName || application.applicant?.full_name || application.applicant?.email || 'Applicant';
}

export function AdmissionsReviewPage() {
  const [filters, setFilters] = useState<AdmissionsFilters>({
    status: 'all',
    paymentStatus: 'all',
  });
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [note, setNote] = useState('');
  const [statusError, setStatusError] = useState<string | null>(null);
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [updating, setUpdating] = useState(false);
  const { data: programmes } = usePublishedProgrammes();
  const { data: applications, error, loading, refresh } = useAdmissionsApplications(filters);

  const selectedApplication = useMemo(
    () => applications.find((application) => application.id === selectedId) ?? applications[0] ?? null,
    [applications, selectedId],
  );

  function updateFilter<Key extends keyof AdmissionsFilters>(key: Key, value: AdmissionsFilters[Key]) {
    setFilters((current) => ({ ...current, [key]: value || undefined }));
  }

  async function handleAddNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!selectedApplication || !note.trim()) {
      return;
    }

    setUpdating(true);
    setStatusError(null);
    setStatusMessage(null);

    try {
      await addApplicationReviewNote(selectedApplication.id, note);
      setNote('');
      await refresh();
      setStatusMessage('Review note added.');
    } catch (noteError) {
      setStatusError(noteError instanceof Error ? noteError.message : 'Unable to add note.');
    } finally {
      setUpdating(false);
    }
  }

  async function handleStatusChange(status: Exclude<ApplicationStatus, 'draft'>) {
    if (!selectedApplication) {
      return;
    }

    setUpdating(true);
    setStatusError(null);
    setStatusMessage(null);

    try {
      await updateApplicationReviewStatus(selectedApplication.id, status);
      await refresh();
      setStatusMessage(`Application status changed to ${statusLabels[status]}.`);
    } catch (updateError) {
      setStatusError(
        updateError instanceof Error ? updateError.message : 'Unable to update application status.',
      );
    } finally {
      setUpdating(false);
    }
  }

  async function openDocument(storagePath: string) {
    setStatusError(null);

    try {
      const signedUrl = await getApplicationDocumentUrl(storagePath);
      window.open(signedUrl, '_blank', 'noopener,noreferrer');
    } catch (documentError) {
      setStatusError(
        documentError instanceof Error ? documentError.message : 'Unable to open document.',
      );
    }
  }

  if (loading) {
    return <LoadingState title="Loading admissions" description="Fetching submitted applications." />;
  }

  return (
    <PageShell
      eyebrow="Admissions Review"
      title="Review submitted applications"
      description="Review paid applications, inspect documents, add internal notes, and update admissions decisions."
      backLink={{ label: 'Back to Admin Dashboard', to: '/admin' }}
    >
      <div className="space-y-6">
        <Alert>
          This dashboard is for admissions review only. Tuition payment and LMS access are not
          implemented in this phase.
        </Alert>
        {error ? <Alert tone="error">{error}</Alert> : null}
        {statusError ? <Alert tone="error">{statusError}</Alert> : null}
        {statusMessage ? <Alert tone="success">{statusMessage}</Alert> : null}

        <section className="rounded border border-slate-200 bg-white p-5 shadow-soft">
          <div className="grid gap-4 md:grid-cols-5">
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Programme
              </span>
              <select
                value={filters.programmeSlug ?? ''}
                onChange={(event) => updateFilter('programmeSlug', event.target.value)}
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">All programmes</option>
                {programmes.map((programme) => (
                  <option key={programme.id} value={programme.slug}>
                    {programme.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Status
              </span>
              <select
                value={filters.status ?? 'all'}
                onChange={(event) =>
                  updateFilter('status', event.target.value as AdmissionsFilters['status'])
                }
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="all">All statuses</option>
                {reviewStatuses.map((status) => (
                  <option key={status} value={status}>
                    {statusLabels[status]}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                Payment
              </span>
              <select
                value={filters.paymentStatus ?? 'all'}
                onChange={(event) =>
                  updateFilter(
                    'paymentStatus',
                    event.target.value as AdmissionsFilters['paymentStatus'],
                  )
                }
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="all">All payments</option>
                {Object.entries(paymentLabels).map(([value, label]) => (
                  <option key={value} value={value}>
                    {label}
                  </option>
                ))}
              </select>
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                From
              </span>
              <input
                type="date"
                value={filters.submittedFrom ?? ''}
                onChange={(event) => updateFilter('submittedFrom', event.target.value)}
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
            <label className="block">
              <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                To
              </span>
              <input
                type="date"
                value={filters.submittedTo ?? ''}
                onChange={(event) => updateFilter('submittedTo', event.target.value)}
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              />
            </label>
          </div>
        </section>

        {applications.length === 0 ? (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-slate-950">No submitted applications found</h2>
            <p className="mt-2 text-sm text-slate-600">
              Submitted and paid applications will appear here once applicants complete payment.
            </p>
          </section>
        ) : (
          <div className="grid gap-6 xl:grid-cols-[0.85fr_1.15fr]">
            <section className="space-y-3">
              {applications.map((application) => (
                <button
                  key={application.id}
                  type="button"
                  onClick={() => setSelectedId(application.id)}
                  className={[
                    'w-full rounded border bg-white p-4 text-left shadow-soft transition hover:border-brand-200',
                    selectedApplication?.id === application.id
                      ? 'border-brand-600'
                      : 'border-slate-200',
                  ].join(' ')}
                >
                  <span className="block text-sm font-bold text-slate-950">
                    {applicantName(application)}
                  </span>
                  <span className="mt-1 block text-sm text-slate-600">
                    {application.programme_title}
                  </span>
                  <span className="mt-3 flex flex-wrap gap-2">
                    <span className="rounded bg-brand-50 px-2 py-1 text-xs font-semibold text-brand-700">
                      {statusLabels[application.status]}
                    </span>
                    <span className="rounded bg-emerald-50 px-2 py-1 text-xs font-semibold text-emerald-700">
                      {paymentLabels[application.payment_status]}
                    </span>
                  </span>
                </button>
              ))}
            </section>

            {selectedApplication ? (
              <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
                <div className="flex flex-col gap-4 border-b border-slate-200 pb-5 lg:flex-row lg:items-start lg:justify-between">
                  <div>
                    <h2 className="text-2xl font-bold text-slate-950">
                      {applicantName(selectedApplication)}
                    </h2>
                    <p className="mt-1 text-sm text-slate-600">
                      {selectedApplication.applicant?.email}
                    </p>
                    <p className="mt-2 text-sm font-semibold text-slate-800">
                      {selectedApplication.programme_title}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={refresh}
                    className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                  >
                    <RefreshCw className="h-4 w-4" aria-hidden="true" />
                    Refresh
                  </button>
                </div>

                <div className="mt-5 grid gap-4 md:grid-cols-3">
                  <div className="rounded bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Status
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-950">
                      {statusLabels[selectedApplication.status]}
                    </p>
                  </div>
                  <div className="rounded bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Payment
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-950">
                      {paymentLabels[selectedApplication.payment_status]}
                    </p>
                  </div>
                  <div className="rounded bg-slate-50 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Fee
                    </p>
                    <p className="mt-1 text-sm font-bold text-slate-950">
                      {formatCurrency(selectedApplication.application_fee)}
                    </p>
                  </div>
                </div>

                <div className="mt-6 grid gap-5 md:grid-cols-2">
                  {Object.entries(selectedApplication.form_data).map(([key, value]) => (
                    <div key={key} className="rounded border border-slate-200 p-4">
                      <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                        {key.replace(/_/g, ' ')}
                      </p>
                      <p className="mt-2 text-sm leading-6 text-slate-700">{value || 'Not provided'}</p>
                    </div>
                  ))}
                  <div className="rounded border border-slate-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Submitted
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      {formatDate(selectedApplication.submitted_at)}
                    </p>
                  </div>
                  <div className="rounded border border-slate-200 p-4">
                    <p className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                      Payment reference
                    </p>
                    <p className="mt-2 text-sm leading-6 text-slate-700">
                      {selectedApplication.payment_reference ?? 'Not available'}
                    </p>
                  </div>
                </div>

                <div className="mt-6">
                  <h3 className="text-lg font-bold text-slate-950">Uploaded documents</h3>
                  <div className="mt-3 grid gap-3 md:grid-cols-2">
                    {selectedApplication.documents.length === 0 ? (
                      <Alert>No uploaded documents found.</Alert>
                    ) : (
                      selectedApplication.documents.map((document) => (
                        <button
                          key={document.id}
                          type="button"
                          onClick={() => openDocument(document.storage_path)}
                          className="flex items-center gap-3 rounded border border-slate-200 p-4 text-left text-sm font-semibold text-slate-700 transition hover:border-brand-200 hover:bg-brand-50"
                        >
                          <FileText className="h-5 w-5 text-brand-700" aria-hidden="true" />
                          <span>
                            <span className="block">{document.file_name}</span>
                            <span className="text-xs font-medium text-slate-500">
                              {document.document_type.replace(/_/g, ' ')}
                            </span>
                          </span>
                        </button>
                      ))
                    )}
                  </div>
                </div>

                <div className="mt-6 grid gap-6 lg:grid-cols-2">
                  <form onSubmit={handleAddNote} className="rounded border border-slate-200 p-4">
                    <h3 className="text-lg font-bold text-slate-950">Internal review notes</h3>
                    <textarea
                      value={note}
                      onChange={(event) => setNote(event.target.value)}
                      rows={4}
                      className="mt-3 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                      placeholder="Add an internal note for the admissions team"
                    />
                    <button
                      type="submit"
                      disabled={updating || !note.trim()}
                      className="mt-3 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      Add Note
                    </button>
                    <div className="mt-4 space-y-3">
                      {selectedApplication.review_notes.map((reviewNote) => (
                        <div key={reviewNote.id} className="rounded bg-slate-50 p-3">
                          <p className="text-sm leading-6 text-slate-700">{reviewNote.note}</p>
                          <p className="mt-2 text-xs font-semibold text-slate-500">
                            {reviewNote.reviewer?.full_name ??
                              reviewNote.reviewer?.email ??
                              'Reviewer'}{' '}
                            - {formatDate(reviewNote.created_at)}
                          </p>
                        </div>
                      ))}
                    </div>
                  </form>

                  <div className="rounded border border-slate-200 p-4">
                    <h3 className="text-lg font-bold text-slate-950">Decision</h3>
                    <div className="mt-3 grid gap-2">
                      {reviewStatuses
                        .filter((status) => status !== 'submitted')
                        .map((status) => (
                          <button
                            key={status}
                            type="button"
                            disabled={updating || selectedApplication.status === status}
                            onClick={() => handleStatusChange(status)}
                            className="rounded border border-slate-300 px-4 py-2 text-left text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
                          >
                            Mark as {statusLabels[status]}
                          </button>
                        ))}
                    </div>

                    <h3 className="mt-6 text-lg font-bold text-slate-950">Audit log</h3>
                    <div className="mt-3 space-y-3">
                      {selectedApplication.audit_logs.length === 0 ? (
                        <p className="text-sm text-slate-500">No status changes logged yet.</p>
                      ) : (
                        selectedApplication.audit_logs.map((log) => (
                          <div key={log.id} className="rounded bg-slate-50 p-3 text-sm">
                            <p className="font-semibold text-slate-800">
                              {log.previous_status
                                ? statusLabels[log.previous_status]
                                : 'None'}{' '}
                              to {statusLabels[log.new_status]}
                            </p>
                            <p className="mt-1 text-xs text-slate-500">
                              {log.actor?.full_name ?? log.actor?.email ?? 'System'} -{' '}
                              {formatDate(log.created_at)}
                            </p>
                          </div>
                        ))
                      )}
                    </div>
                  </div>
                </div>
              </section>
            ) : null}
          </div>
        )}
      </div>
    </PageShell>
  );
}

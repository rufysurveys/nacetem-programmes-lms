import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import {
  getDraftApplicationForProgramme,
  initializeApplicationPayment,
  saveApplicationDraft,
  uploadApplicationDocument,
  verifyApplicationPayment,
} from '../../services/applications.service';
import { usePublishedProgramme } from '../../hooks/useProgrammes';
import { formatCurrency } from '../../lib/utils/format';
import type {
  ApplicantApplication,
  ApplicationDocument,
  ApplicationFormData,
} from '../../types/application';

const emptyFormData: ApplicationFormData = {
  first_name: '',
  last_name: '',
  phone: '',
  address: '',
  highest_qualification: '',
  institution: '',
  graduation_year: '',
  employment_status: '',
  employer: '',
  statement_of_purpose: '',
};

const documentRequirements = [
  { key: 'academic_certificate', label: 'Academic certificate' },
  { key: 'academic_transcript', label: 'Academic transcript' },
  { key: 'cv', label: 'Current CV' },
  { key: 'valid_id', label: 'Valid means of identification' },
  { key: 'nysc_certificate', label: 'NYSC certificate or exemption, if applicable' },
];

const requiredFormFields: Array<keyof ApplicationFormData> = [
  'first_name',
  'last_name',
  'phone',
  'address',
  'highest_qualification',
  'institution',
  'graduation_year',
  'statement_of_purpose',
];

const requiredDocumentKeys = documentRequirements
  .filter((requirement) => requirement.key !== 'nysc_certificate')
  .map((requirement) => requirement.key);

const panelClassName =
  'rounded border border-slate-200 bg-white p-5 shadow-soft dark:border-slate-800 dark:bg-slate-900 dark:shadow-[0_18px_45px_rgba(0,0,0,0.22)]';

const labelClassName = 'text-sm font-semibold text-slate-700 dark:text-slate-200';

const fieldBaseClassName =
  'w-full rounded border bg-white px-4 py-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 focus:border-brand-600 focus:ring-4 focus:ring-brand-100 disabled:bg-slate-100 disabled:text-slate-500 dark:border-slate-700 dark:bg-slate-950 dark:text-white dark:placeholder:text-slate-500 dark:focus:ring-brand-500/20 dark:disabled:bg-slate-800 dark:disabled:text-slate-500';

const fieldDefaultBorderClassName = 'border-slate-300 dark:border-slate-700';

const secondaryButtonClassName =
  'rounded border border-slate-300 bg-white px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200 dark:hover:bg-slate-800';

function mergeFormData(data: unknown): ApplicationFormData {
  return { ...emptyFormData, ...(data as Partial<ApplicationFormData>) };
}

function RequiredBadge({ placement = 'center' }: { placement?: 'center' | 'top' }) {
  return (
    <span
      className={[
        'pointer-events-none absolute right-3 rounded bg-red-600 px-2 py-1 text-xs font-bold uppercase tracking-wide text-white shadow-sm',
        placement === 'top' ? 'top-4' : 'top-1/2 -translate-y-1/2',
      ].join(' ')}
    >
      required
    </span>
  );
}

function RequiredUploadMessage() {
  return (
    <span className="mt-3 inline-flex rounded bg-red-600 px-3 py-1.5 text-xs font-bold uppercase tracking-wide text-white shadow-sm">
      required
    </span>
  );
}

export function ApplyPage() {
  const { programmeSlug } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { data: programme, error: programmeError, loading: programmeLoading } =
    usePublishedProgramme(programmeSlug);
  const [application, setApplication] = useState<ApplicantApplication | null>(null);
  const [formData, setFormData] = useState<ApplicationFormData>(emptyFormData);
  const [files, setFiles] = useState<Record<string, File | null>>({});
  const [loadingDraft, setLoadingDraft] = useState(false);
  const [saving, setSaving] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [attemptedReference, setAttemptedReference] = useState<string | null>(null);
  const [validationAttempted, setValidationAttempted] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [draftMessage, setDraftMessage] = useState<string | null>(null);
  const [draftMessageVisible, setDraftMessageVisible] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const existingDocumentTypes = useMemo(
    () => new Set((application?.documents ?? []).map((document) => document.document_type)),
    [application],
  );

  useEffect(() => {
    const currentProgramme = programme;

    if (!currentProgramme) {
      return;
    }

    const currentProgrammeId = currentProgramme.id;
    let mounted = true;

    async function loadDraft() {
      setLoadingDraft(true);
      setError(null);

      try {
        const draft = await getDraftApplicationForProgramme(currentProgrammeId);

        if (!mounted) {
          return;
        }

        setApplication(draft);

        if (draft) {
          setFormData(mergeFormData(draft.form_data));
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load application.');
        }
      } finally {
        if (mounted) {
          setLoadingDraft(false);
        }
      }
    }

    loadDraft();

    return () => {
      mounted = false;
    };
  }, [programme]);

  useEffect(() => {
    const reference = searchParams.get('reference') ?? searchParams.get('trxref');

    if (!reference || verifying || attemptedReference === reference) {
      return;
    }

    async function verifyReference(paymentReference: string) {
      setVerifying(true);
      setAttemptedReference(paymentReference);
      setError(null);
      setMessage(null);

      try {
        const result = await verifyApplicationPayment(paymentReference);
        setApplication({ ...result.application, documents: application?.documents ?? [] });
        setMessage('Payment verified. Your application has been submitted and marked as paid.');
        setSearchParams({}, { replace: true });
      } catch (verifyError) {
        setError(
          verifyError instanceof Error
            ? verifyError.message
            : 'Unable to verify application payment.',
        );
      } finally {
        setVerifying(false);
      }
    }

    verifyReference(reference);
  }, [application?.documents, attemptedReference, searchParams, setSearchParams, verifying]);

  useEffect(() => {
    if (!draftMessage) {
      return;
    }

    setDraftMessageVisible(true);

    const fadeTimer = window.setTimeout(() => {
      setDraftMessageVisible(false);
    }, 9500);

    const clearTimer = window.setTimeout(() => {
      setDraftMessage(null);
    }, 10000);

    return () => {
      window.clearTimeout(fadeTimer);
      window.clearTimeout(clearTimer);
    };
  }, [draftMessage]);

  function updateField<Key extends keyof ApplicationFormData>(key: Key, value: ApplicationFormData[Key]) {
    setFormData((current) => ({ ...current, [key]: value }));
  }

  function updateFile(documentType: string, event: ChangeEvent<HTMLInputElement>) {
    setFiles((current) => ({
      ...current,
      [documentType]: event.target.files?.[0] ?? null,
    }));
  }

  function isFieldMissing(field: keyof ApplicationFormData) {
    return formData[field].trim().length === 0;
  }

  function isRequiredDocumentMissing(documentType: string) {
    return !files[documentType] && !existingDocumentTypes.has(documentType);
  }

  function shouldShowFieldRequired(field: keyof ApplicationFormData) {
    return validationAttempted && isFieldMissing(field);
  }

  function shouldShowDocumentRequired(documentType: string) {
    return validationAttempted && requiredDocumentKeys.includes(documentType) && isRequiredDocumentMissing(documentType);
  }

  function validateApplicationRequirements() {
    const hasMissingFields = requiredFormFields.some((field) => isFieldMissing(field));
    const hasMissingDocuments = requiredDocumentKeys.some((documentType) =>
      isRequiredDocumentMissing(documentType),
    );

    return !hasMissingFields && !hasMissingDocuments;
  }

  async function saveDraft() {
    if (!programme) {
      throw new Error('Programme is required.');
    }

    const saved = await saveApplicationDraft({
      programme_id: programme.id,
      programme_slug: programme.slug,
      programme_title: programme.title,
      application_fee: programme.application_fee,
      form_data: formData,
    });

    const uploadedDocuments: ApplicationDocument[] = [];

    for (const requirement of documentRequirements) {
      const file = files[requirement.key];

      if (file) {
        uploadedDocuments.push(await uploadApplicationDocument(saved.id, requirement.key, file));
      }
    }

    setFiles({});
    const previousDocuments = application?.documents ?? [];
    const nextDocuments = [
      ...previousDocuments.filter(
        (document) =>
          !uploadedDocuments.some((uploaded) => uploaded.document_type === document.document_type),
      ),
      ...uploadedDocuments,
    ];
    const nextApplication = { ...saved, documents: nextDocuments };
    setApplication(nextApplication);
    return nextApplication;
  }

  async function handleSaveDraft(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);
    setDraftMessage(null);

    try {
      await saveDraft();
      setDraftMessage('Draft saved. You can return to complete payment later.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save draft.');
    } finally {
      setSaving(false);
    }
  }

  async function handleSubmitAndPay() {
    setValidationAttempted(true);
    setSubmitting(true);
    setError(null);
    setMessage(null);
    setDraftMessage(null);

    try {
      if (!validateApplicationRequirements()) {
        throw new Error('Please complete all required application fields and uploads.');
      }

      const savedApplication = await saveDraft();
      const missingDocuments = documentRequirements.filter(
        (requirement) =>
          requirement.key !== 'nysc_certificate' &&
          !savedApplication.documents.some((document) => document.document_type === requirement.key),
      );

      if (missingDocuments.length > 0) {
        throw new Error(
          `Upload required documents before payment: ${missingDocuments
            .map((item) => item.label)
            .join(', ')}.`,
        );
      }

      const payment = await initializeApplicationPayment(
        savedApplication.id,
        `${window.location.origin}/apply/${savedApplication.programme_slug}`,
      );
      window.location.href = payment.authorization_url;
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to start payment.');
      setSubmitting(false);
    }
  }

  if (programmeLoading || loadingDraft) {
    return <LoadingState title="Loading application" description="Preparing your application form." />;
  }

  if (programmeError) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert tone="error">{programmeError}</Alert>
      </section>
    );
  }

  if (!programme) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <Alert>This programme is not available for applications.</Alert>
        <Link
          to="/programmes"
          className="mt-5 inline-flex rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to programmes
        </Link>
      </section>
    );
  }

  const locked = application?.status !== undefined && application.status !== 'draft';

  return (
    <PageShell
      eyebrow="Application"
      title={`Apply for ${programme.title}`}
      description="Complete your application, upload supporting documents, then pay the application fee securely."
    >
      <form onSubmit={handleSaveDraft} className="space-y-8">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}
        {verifying ? (
          <Alert>Verifying your payment reference. Please keep this page open.</Alert>
        ) : null}

        <section className="rounded border border-brand-100 bg-brand-50 p-5 dark:border-emerald-500/20 dark:bg-emerald-500/10">
          <div className="grid gap-4 md:grid-cols-3">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-emerald-300">
                Selected Programme
              </p>
              <p className="mt-1 text-sm font-bold text-brand-900 dark:text-white">
                {programme.title}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-emerald-300">
                Application Fee
              </p>
              <p className="mt-1 text-sm font-bold text-brand-900 dark:text-white">
                {formatCurrency(programme.application_fee)}
              </p>
            </div>
            <div>
              <p className="text-xs font-semibold uppercase tracking-wide text-brand-700 dark:text-emerald-300">
                Processing Time
              </p>
              <p className="mt-1 text-sm font-bold text-brand-900 dark:text-white">
                Applications are processed within 5 to 10 business days.
              </p>
            </div>
          </div>
        </section>

        {locked ? (
          <Alert tone="success">
            This application has been submitted. You can track the latest status from your
            applicant dashboard.
          </Alert>
        ) : null}

        <section className={panelClassName}>
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">
            Applicant information
          </h2>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            <label className="block">
              <span className={labelClassName}>First name</span>
              <span className="relative mt-2 block">
                <input
                  value={formData.first_name}
                  onChange={(event) => updateField('first_name', event.target.value)}
                  disabled={locked}
                  className={[
                    fieldBaseClassName,
                    shouldShowFieldRequired('first_name')
                      ? 'border-red-500 pr-28'
                      : fieldDefaultBorderClassName,
                  ].join(' ')}
                />
                {shouldShowFieldRequired('first_name') ? <RequiredBadge /> : null}
              </span>
            </label>
            <label className="block">
              <span className={labelClassName}>Last name</span>
              <span className="relative mt-2 block">
                <input
                  value={formData.last_name}
                  onChange={(event) => updateField('last_name', event.target.value)}
                  disabled={locked}
                  className={[
                    fieldBaseClassName,
                    shouldShowFieldRequired('last_name')
                      ? 'border-red-500 pr-28'
                      : fieldDefaultBorderClassName,
                  ].join(' ')}
                />
                {shouldShowFieldRequired('last_name') ? <RequiredBadge /> : null}
              </span>
            </label>
            <label className="block">
              <span className={labelClassName}>Phone number</span>
              <span className="relative mt-2 block">
                <input
                  value={formData.phone}
                  onChange={(event) => updateField('phone', event.target.value)}
                  disabled={locked}
                  className={[
                    fieldBaseClassName,
                    shouldShowFieldRequired('phone')
                      ? 'border-red-500 pr-28'
                      : fieldDefaultBorderClassName,
                  ].join(' ')}
                />
                {shouldShowFieldRequired('phone') ? <RequiredBadge /> : null}
              </span>
            </label>
            <label className="block">
              <span className={labelClassName}>Highest qualification</span>
              <span className="relative mt-2 block">
                <input
                  value={formData.highest_qualification}
                  onChange={(event) => updateField('highest_qualification', event.target.value)}
                  disabled={locked}
                  className={[
                    fieldBaseClassName,
                    shouldShowFieldRequired('highest_qualification')
                      ? 'border-red-500 pr-28'
                      : fieldDefaultBorderClassName,
                  ].join(' ')}
                />
                {shouldShowFieldRequired('highest_qualification') ? <RequiredBadge /> : null}
              </span>
            </label>
            <label className="block">
              <span className={labelClassName}>Institution attended</span>
              <span className="relative mt-2 block">
                <input
                  value={formData.institution}
                  onChange={(event) => updateField('institution', event.target.value)}
                  disabled={locked}
                  className={[
                    fieldBaseClassName,
                    shouldShowFieldRequired('institution')
                      ? 'border-red-500 pr-28'
                      : fieldDefaultBorderClassName,
                  ].join(' ')}
                />
                {shouldShowFieldRequired('institution') ? <RequiredBadge /> : null}
              </span>
            </label>
            <label className="block">
              <span className={labelClassName}>Graduation year</span>
              <span className="relative mt-2 block">
                <input
                  value={formData.graduation_year}
                  onChange={(event) => updateField('graduation_year', event.target.value)}
                  disabled={locked}
                  className={[
                    fieldBaseClassName,
                    shouldShowFieldRequired('graduation_year')
                      ? 'border-red-500 pr-28'
                      : fieldDefaultBorderClassName,
                  ].join(' ')}
                />
                {shouldShowFieldRequired('graduation_year') ? <RequiredBadge /> : null}
              </span>
            </label>
            <label className="block">
              <span className={labelClassName}>Employment status</span>
              <input
                value={formData.employment_status}
                onChange={(event) => updateField('employment_status', event.target.value)}
                disabled={locked}
                className={`mt-2 ${fieldBaseClassName} ${fieldDefaultBorderClassName}`}
              />
            </label>
            <label className="block">
              <span className={labelClassName}>Employer</span>
              <input
                value={formData.employer}
                onChange={(event) => updateField('employer', event.target.value)}
                disabled={locked}
                className={`mt-2 ${fieldBaseClassName} ${fieldDefaultBorderClassName}`}
              />
            </label>
          </div>
          <label className="mt-5 block">
            <span className={labelClassName}>Contact address</span>
            <span className="relative mt-2 block">
              <textarea
                value={formData.address}
                onChange={(event) => updateField('address', event.target.value)}
                disabled={locked}
                rows={3}
                className={[
                  fieldBaseClassName,
                  shouldShowFieldRequired('address')
                    ? 'border-red-500 pr-28'
                    : fieldDefaultBorderClassName,
                ].join(' ')}
              />
              {shouldShowFieldRequired('address') ? <RequiredBadge placement="top" /> : null}
            </span>
          </label>
          <label className="mt-5 block">
            <span className={labelClassName}>Statement of purpose</span>
            <span className="relative mt-2 block">
              <textarea
                value={formData.statement_of_purpose}
                onChange={(event) => updateField('statement_of_purpose', event.target.value)}
                disabled={locked}
                rows={5}
                className={[
                  fieldBaseClassName,
                  shouldShowFieldRequired('statement_of_purpose')
                    ? 'border-red-500 pr-28'
                    : fieldDefaultBorderClassName,
                ].join(' ')}
              />
              {shouldShowFieldRequired('statement_of_purpose') ? (
                <RequiredBadge placement="top" />
              ) : null}
            </span>
          </label>
        </section>

        <section className={panelClassName}>
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">
            Supporting documents
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500 dark:text-slate-400">
            Upload PDF, JPG, PNG, DOC, or DOCX files. Each file should be 10MB or less.
          </p>
          <div className="mt-5 grid gap-5 md:grid-cols-2">
            {documentRequirements.map((requirement) => (
              <label
                key={requirement.key}
                className="block rounded border border-slate-200 p-4 dark:border-slate-800 dark:bg-slate-950/40"
              >
                <span className={labelClassName}>{requirement.label}</span>
                <input
                  type="file"
                  accept=".pdf,.jpg,.jpeg,.png,.doc,.docx"
                  onChange={(event) => updateFile(requirement.key, event)}
                  disabled={locked}
                  className="mt-3 block w-full text-sm text-slate-600 file:mr-4 file:rounded file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700 dark:text-slate-300 dark:file:bg-brand-900/50 dark:file:text-emerald-200"
                />
                {existingDocumentTypes.has(requirement.key) ? (
                  <span className="mt-2 block text-xs font-semibold text-emerald-700 dark:text-emerald-300">
                    Uploaded
                  </span>
                ) : null}
                {shouldShowDocumentRequired(requirement.key) ? <RequiredUploadMessage /> : null}
              </label>
            ))}
          </div>
        </section>

        <section className={panelClassName}>
          <h2 className="text-xl font-bold text-slate-950 dark:text-white">Application fee</h2>
          <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
            Submit your application by paying the {formatCurrency(programme.application_fee)}
            application fee. Your application will only be marked submitted and paid after secure
            Paystack verification.
          </p>
          <div className="mt-5 flex flex-wrap gap-3">
            <button
              type="submit"
              disabled={saving || submitting || locked}
              className={secondaryButtonClassName}
            >
              {saving ? 'Saving...' : 'Save Draft'}
            </button>
            <button
              type="button"
              onClick={handleSubmitAndPay}
              disabled={saving || submitting || locked}
              className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? 'Starting payment...' : `Submit & Pay ${formatCurrency(programme.application_fee)}`}
            </button>
            <Link
              to="/applicant"
              className={secondaryButtonClassName}
            >
              Applicant Dashboard
            </Link>
          </div>
          {draftMessage ? (
            <div
              className={[
                'mt-5 transition-opacity duration-500',
                draftMessageVisible ? 'opacity-100' : 'opacity-0',
              ].join(' ')}
            >
              <Alert tone="success">{draftMessage}</Alert>
            </div>
          ) : null}
        </section>
      </form>
    </PageShell>
  );
}

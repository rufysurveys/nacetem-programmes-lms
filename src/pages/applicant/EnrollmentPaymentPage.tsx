import { CreditCard, GraduationCap } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, useParams, useSearchParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { formatCurrency } from '../../lib/utils/format';
import {
  getAcceptedApplicationForEnrollment,
  initializeTuitionPayment,
  verifyTuitionPayment,
} from '../../services/enrollment.service';
import type { ApplicationRecord } from '../../types/application';
import type { Enrollment, TuitionPaymentWithApplicant } from '../../types/enrollment';
import type { Programme } from '../../types/programme';

export function EnrollmentPaymentPage() {
  const { applicationId } = useParams();
  const [searchParams, setSearchParams] = useSearchParams();
  const { refreshProfile } = useAuth();
  const [application, setApplication] = useState<ApplicationRecord | null>(null);
  const [programme, setProgramme] = useState<Programme | null>(null);
  const [enrollment, setEnrollment] = useState<Enrollment | null>(null);
  const [tuitionPayment, setTuitionPayment] = useState<TuitionPaymentWithApplicant | null>(null);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState(false);
  const [verifying, setVerifying] = useState(false);
  const [attemptedReference, setAttemptedReference] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!applicationId) {
      setLoading(false);
      setError('Application ID is missing.');
      return;
    }

    const currentApplicationId = applicationId;
    let mounted = true;

    async function loadEnrollmentContext() {
      setLoading(true);
      setError(null);

      try {
        const context = await getAcceptedApplicationForEnrollment(currentApplicationId);

        if (!mounted) {
          return;
        }

        if (!context) {
          setError('Only accepted applicants can access enrollment payment.');
          return;
        }

        setApplication(context.application);
        setProgramme(context.programme);
        setEnrollment(context.enrollment);
        setTuitionPayment(context.tuitionPayment);
      } catch (loadError) {
        if (mounted) {
          setError(
            loadError instanceof Error ? loadError.message : 'Unable to load enrollment payment.',
          );
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadEnrollmentContext();

    return () => {
      mounted = false;
    };
  }, [applicationId]);

  useEffect(() => {
    const reference = searchParams.get('reference') ?? searchParams.get('trxref');

    if (!reference || verifying || attemptedReference === reference) {
      return;
    }

    async function verify(referenceToVerify: string) {
      setVerifying(true);
      setAttemptedReference(referenceToVerify);
      setError(null);
      setMessage(null);

      try {
        const result = await verifyTuitionPayment(referenceToVerify);
        setTuitionPayment(result.payment);
        setEnrollment(result.enrollment);
        await refreshProfile();
        setSearchParams({}, { replace: true });
        setMessage('Tuition payment verified. Enrollment is active and LMS access has been granted.');
      } catch (verifyError) {
        setError(
          verifyError instanceof Error ? verifyError.message : 'Unable to verify tuition payment.',
        );
      } finally {
        setVerifying(false);
      }
    }

    verify(reference);
  }, [attemptedReference, refreshProfile, searchParams, setSearchParams, verifying]);

  async function handleStartPayment() {
    if (!application || !programme) {
      return;
    }

    setStarting(true);
    setError(null);
    setMessage(null);

    try {
      const payment = await initializeTuitionPayment(
        application.id,
        `${window.location.origin}/enrollment/${application.id}`,
      );
      window.location.href = payment.authorization_url;
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Unable to start tuition payment.');
      setStarting(false);
    }
  }

  if (loading) {
    return <LoadingState title="Loading enrollment" description="Preparing tuition payment." />;
  }

  const tuitionFee = programme?.tuition_fee ?? 0;

  return (
    <PageShell
      eyebrow="Enrollment"
      title="Tuition payment"
      description="Accepted applicants can complete tuition payment to activate enrollment and LMS access."
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}
        {verifying ? <Alert>Verifying tuition payment. Please keep this page open.</Alert> : null}

        {!application || !programme ? (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-slate-950">Enrollment payment unavailable</h2>
            <p className="mt-2 text-sm leading-6 text-slate-600">
              This page is available only after admissions acceptance.
            </p>
            <Link
              to="/applicant"
              className="mt-5 inline-flex rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white"
            >
              Back to dashboard
            </Link>
          </section>
        ) : (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
            <div className="flex flex-col gap-5 lg:flex-row lg:items-start lg:justify-between">
              <div>
                <p className="text-sm font-semibold uppercase tracking-wide text-accent-600">
                  Accepted Programme
                </p>
                <h2 className="mt-2 text-2xl font-bold text-slate-950">{programme.title}</h2>
                <p className="mt-3 max-w-2xl text-sm leading-6 text-slate-600">
                  Your admission has been accepted. Pay tuition to complete enrollment. LMS access is
                  granted only after successful tuition verification.
                </p>
              </div>
              <div className="rounded border border-brand-100 bg-brand-50 p-5">
                <CreditCard className="h-6 w-6 text-brand-700" aria-hidden="true" />
                <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-brand-700">
                  Tuition Fee
                </p>
                <p className="mt-1 text-2xl font-bold text-brand-900">
                  {tuitionFee > 0 ? formatCurrency(tuitionFee) : 'Not configured'}
                </p>
              </div>
            </div>

            {enrollment ? (
              <div className="mt-6 rounded border border-emerald-100 bg-emerald-50 p-5">
                <div className="flex items-start gap-3">
                  <GraduationCap className="h-5 w-5 text-emerald-700" aria-hidden="true" />
                  <div>
                    <p className="text-sm font-bold text-emerald-800">Enrollment active</p>
                    <p className="mt-1 text-sm leading-6 text-emerald-800/80">
                      Tuition payment is verified. Your role has been updated for LMS access.
                    </p>
                    {tuitionPayment?.reference ? (
                      <Link
                        to={`/payments/tuition/${tuitionPayment.reference}`}
                        className="mt-3 inline-flex rounded bg-emerald-700 px-4 py-2 text-sm font-semibold text-white"
                      >
                        View Receipt
                      </Link>
                    ) : null}
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-200 pt-5">
                <button
                  type="button"
                  onClick={handleStartPayment}
                  disabled={starting || tuitionFee <= 0}
                  className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {starting ? 'Starting payment...' : 'Pay Tuition'}
                </button>
                <Link
                  to="/applicant"
                  className="rounded border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  Back to Dashboard
                </Link>
              </div>
            )}
          </section>
        )}
      </div>
    </PageShell>
  );
}

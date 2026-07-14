import { Award } from 'lucide-react';
import { useEffect, useState } from 'react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { getStudentCertificates } from '../../services/lms.service';
import type { LmsCertificate } from '../../types/lms';

export function LmsCertificatesPage() {
  const [certificates, setCertificates] = useState<LmsCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadCertificates() {
      setLoading(true);
      setError(null);

      try {
        const result = await getStudentCertificates();

        if (mounted) {
          setCertificates(result);
        }
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load certificates.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadCertificates();

    return () => {
      mounted = false;
    };
  }, []);

  if (loading) {
    return <LoadingState title="Loading certificates" description="Fetching issued certificates." />;
  }

  return (
    <PageShell
      eyebrow="Certificates"
      title="My certificates"
      description="View certificates issued after passing course quizzes."
      backLink={{ label: 'Back to LMS', to: '/lms' }}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {certificates.length === 0 ? (
          <section className="rounded border border-slate-200 bg-white p-6 shadow-soft">
            <h2 className="text-xl font-bold text-slate-950">No certificates yet</h2>
            <p className="mt-2 text-sm text-slate-600">
              Certificates are generated after you pass a course quiz.
            </p>
          </section>
        ) : (
          <div className="grid gap-5 md:grid-cols-2">
            {certificates.map((certificate) => (
              <article
                key={certificate.id}
                className="rounded border border-slate-200 bg-white p-6 shadow-soft"
              >
                <Award className="h-8 w-8 text-accent-600" aria-hidden="true" />
                <p className="mt-4 text-sm font-semibold uppercase tracking-wide text-accent-600">
                  Certificate of Completion
                </p>
                <h2 className="mt-2 text-xl font-bold text-slate-950">
                  {certificate.course?.title ?? 'Course'}
                </h2>
                <p className="mt-2 text-sm text-slate-600">
                  {certificate.programme?.title ?? 'Programme'}
                </p>
                <div className="mt-5 rounded bg-brand-50 p-4 text-sm">
                  <p className="font-semibold text-brand-900">
                    Certificate No: {certificate.certificate_number}
                  </p>
                  <p className="mt-1 font-semibold text-brand-900">
                    Verification Code: {certificate.verification_code}
                  </p>
                  <p className="mt-1 text-brand-900/75">
                    Issued {new Date(certificate.issued_at).toLocaleDateString()}
                  </p>
                </div>
              </article>
            ))}
          </div>
        )}
      </div>
    </PageShell>
  );
}

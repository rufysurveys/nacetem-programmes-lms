import { useEffect, useState } from 'react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { getAdminCertificates } from '../../services/lms.service';
import type { LmsCertificate } from '../../types/lms';

export function CertificatesAdminPage() {
  const [certificates, setCertificates] = useState<LmsCertificate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let mounted = true;

    async function loadCertificates() {
      setLoading(true);
      setError(null);

      try {
        const result = await getAdminCertificates();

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
      title="Issued certificates"
      description="View generated certificates and verification codes."
      backLink={{ label: 'Back to Admin Dashboard', to: '/admin' }}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {certificates.length === 0 ? (
          <section className="rounded-xl border border-dashed border-gray-300 bg-slate-50 p-6 transition-colors duration-300 dark:border-slate-600 dark:bg-slate-800/50">
            <h2 className="text-xl font-bold text-gray-500 transition-colors duration-300 dark:text-gray-400">No certificates issued yet</h2>
          </section>
        ) : (
          <div className="overflow-hidden rounded border border-slate-200 bg-white shadow-soft">
            <div className="grid min-w-[900px] grid-cols-[1fr_1fr_1fr_1fr] gap-4 border-b border-slate-200 bg-slate-50 px-5 py-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
              <span>Student</span>
              <span>Course</span>
              <span>Certificate</span>
              <span>Issued</span>
            </div>
            <div className="divide-y divide-slate-200 overflow-x-auto">
              {certificates.map((certificate) => (
                <article
                  key={certificate.id}
                  className="grid min-w-[900px] grid-cols-[1fr_1fr_1fr_1fr] gap-4 px-5 py-4 text-sm"
                >
                  <div>
                    <p className="font-semibold text-slate-950">
                      {certificate.student?.full_name ?? certificate.student?.email ?? 'Student'}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">{certificate.student?.email}</p>
                  </div>
                  <p className="font-medium text-slate-700">{certificate.course?.title}</p>
                  <div>
                    <p className="font-semibold text-slate-950">
                      {certificate.certificate_number}
                    </p>
                    <p className="mt-1 text-xs text-slate-500">
                      Code: {certificate.verification_code}
                    </p>
                  </div>
                  <p className="text-slate-600">
                    {new Date(certificate.issued_at).toLocaleDateString()}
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

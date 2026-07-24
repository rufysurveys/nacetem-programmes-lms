import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { getStoredFacilitators, uploadFacilitatorProfile } from '../../services/facilitators.service';

export function FacilitatorsAdminPage() {
  const navigate = useNavigate();
  const [name, setName] = useState('');
  const [role, setRole] = useState('');
  const [bio, setBio] = useState('');
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [cvFile, setCvFile] = useState<File | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [facilitators, setFacilitators] = useState(getStoredFacilitators());

  useEffect(() => {
    setFacilitators(getStoredFacilitators());
  }, []);

  async function handleSubmit(event: React.FormEvent) {
    event.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    try {
      if (!name.trim() || !role.trim() || !bio.trim()) {
        throw new Error('Please fill in the name, role, and bio.');
      }

      await uploadFacilitatorProfile({ name, role, bio, photoFile, cvFile });
      setName('');
      setRole('');
      setBio('');
      setPhotoFile(null);
      setCvFile(null);
      setFacilitators(getStoredFacilitators());
      setMessage('Facilitator profile saved and ready to display.');
      navigate('/facilitators');
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to save facilitator.');
    } finally {
      setSaving(false);
    }
  }

  return (
    <PageShell
      eyebrow="Admin"
      title="Facilitator management"
      description="Upload a new facilitator’s photo and CV so the public page can display them."
      backLink={{ label: 'Back to dashboard', to: '/admin' }}
    >
      <div className="w-full max-w-4xl space-y-6">
        <form onSubmit={handleSubmit} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <div className="grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Name
              <input value={name} onChange={(event) => setName(event.target.value)} className="mt-2 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" required />
            </label>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Role
              <input value={role} onChange={(event) => setRole(event.target.value)} className="mt-2 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" required />
            </label>
          </div>

          <label className="mt-4 block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Bio
            <textarea value={bio} onChange={(event) => setBio(event.target.value)} rows={5} className="mt-2 w-full rounded border border-slate-300 px-3 py-2 dark:border-slate-700 dark:bg-slate-950" required />
          </label>

          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              Photo
              <input type="file" accept="image/*" onChange={(event) => setPhotoFile(event.target.files?.[0] ?? null)} className="mt-2 w-full rounded border border-dashed border-slate-300 px-3 py-3 dark:border-slate-700" />
            </label>
            <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
              CV
              <input type="file" accept=".pdf,.doc,.docx" onChange={(event) => setCvFile(event.target.files?.[0] ?? null)} className="mt-2 w-full rounded border border-dashed border-slate-300 px-3 py-3 dark:border-slate-700" />
            </label>
          </div>

          {message ? <div className="mt-4"><Alert tone="success">{message}</Alert></div> : null}
          {error ? <div className="mt-4"><Alert tone="error">{error}</Alert></div> : null}

          <button type="submit" disabled={saving} className="mt-6 rounded bg-emerald-600 px-5 py-3 font-semibold text-white disabled:opacity-60">
            {saving ? 'Saving...' : 'Save facilitator'}
          </button>
        </form>

        <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">Saved facilitators</h2>
          {facilitators.length === 0 ? (
            <p className="mt-3 text-sm text-slate-600 dark:text-slate-400">No facilitators added yet.</p>
          ) : (
            <ul className="mt-4 space-y-3">
              {facilitators.map((facilitator) => (
                <li key={facilitator.id} className="rounded border border-slate-200 p-3 dark:border-slate-800">
                  <p className="font-semibold text-slate-900 dark:text-white">{facilitator.name}</p>
                  <p className="text-sm text-slate-600 dark:text-slate-400">{facilitator.role}</p>
                  {facilitator.photoUrl ? <p className="mt-2 text-xs text-emerald-700">Photo uploaded</p> : null}
                  {facilitator.cvUrl ? <p className="mt-1 text-xs text-emerald-700">CV uploaded</p> : null}
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </PageShell>
  );
}

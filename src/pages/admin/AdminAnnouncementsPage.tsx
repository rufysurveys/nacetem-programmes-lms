import { type FormEvent, useState } from 'react';
import { Megaphone } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { usePublishedProgrammes } from '../../hooks/useProgrammes';
import { createAnnouncement } from '../../services/notification.service';
import type { NotificationSeverity } from '../../types/notification';
import type { UserRole } from '../../types/auth';

const AUDIENCE_ROLES: { value: UserRole | ''; label: string }[] = [
  { value: '', label: 'Every role' },
  { value: 'student', label: 'Students only' },
  { value: 'instructor', label: 'Instructors only' },
  { value: 'applicant', label: 'Applicants only' },
];

export function AdminAnnouncementsPage() {
  const { data: programmes, loading: loadingProgrammes } = usePublishedProgrammes();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [severity, setSeverity] = useState<NotificationSeverity>('general');
  const [audienceRole, setAudienceRole] = useState<UserRole | ''>('');
  const [audienceProgrammeId, setAudienceProgrammeId] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSending(true);
    setError(null);
    setMessage(null);

    try {
      const recipientCount = await createAnnouncement({
        title,
        body,
        severity,
        audienceRole: audienceRole || undefined,
        audienceProgrammeId: audienceProgrammeId || undefined,
      });
      setMessage(`Announcement sent to ${recipientCount} recipient(s).`);
      setTitle('');
      setBody('');
      setSeverity('general');
      setAudienceRole('');
      setAudienceProgrammeId('');
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Unable to send the announcement.');
    } finally {
      setSending(false);
    }
  }

  return (
    <PageShell
      eyebrow="Admin"
      title="Announcements"
      description="Send a broadcast notification to a chosen audience. Recipients only receive it if their own notification preference allows it."
    >
      <form onSubmit={handleSubmit} className="max-w-2xl space-y-5 rounded-xl border border-slate-200/70 bg-white p-6 shadow-sm dark:border-white/[0.05] dark:bg-[#161F30]/80">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}

        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          Title
          <input
            value={title}
            onChange={(event) => setTitle(event.target.value)}
            minLength={3}
            maxLength={160}
            required
            className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
          />
        </label>

        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          Message
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
            maxLength={2000}
            rows={5}
            className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
          />
        </label>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Priority
            <select
              value={severity}
              onChange={(event) => setSeverity(event.target.value as NotificationSeverity)}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
            >
              <option value="general">General</option>
              <option value="important">Important</option>
            </select>
            <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400">
              Recipients who set their preference to &quot;important updates only&quot; only receive important announcements.
            </span>
          </label>

          <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
            Audience role
            <select
              value={audienceRole}
              onChange={(event) => setAudienceRole(event.target.value as UserRole | '')}
              className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
            >
              {AUDIENCE_ROLES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
          Limit to programme (optional)
          <select
            value={audienceProgrammeId}
            onChange={(event) => setAudienceProgrammeId(event.target.value)}
            disabled={loadingProgrammes}
            className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
          >
            <option value="">Every programme</option>
            {programmes.map((programme) => (
              <option key={programme.id} value={programme.id}>
                {programme.title}
              </option>
            ))}
          </select>
          <span className="mt-1 block text-xs font-normal text-slate-500 dark:text-slate-400">
            Only actively enrolled, payment-verified students of this programme receive the announcement.
          </span>
        </label>

        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#10B981] dark:text-[#0B0F19]"
        >
          <Megaphone className="h-4 w-4" aria-hidden="true" />
          {sending ? 'Sending...' : 'Send announcement'}
        </button>
      </form>
    </PageShell>
  );
}

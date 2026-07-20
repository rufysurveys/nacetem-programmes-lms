import { type FormEvent, useCallback, useEffect, useState } from 'react';
import { History, Megaphone, RotateCcw } from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { useAuth } from '../../hooks/useAuth';
import { usePublishedProgrammes } from '../../hooks/useProgrammes';
import {
  createAnnouncement,
  getAdminAnnouncementHistory,
  retractAdminAnnouncement,
} from '../../services/notification.service';
import type { UserRole } from '../../types/auth';
import type { AdminAnnouncement, NotificationSeverity } from '../../types/notification';

type AudienceMode = 'everyone' | 'role' | 'programme';

const AUDIENCE_ROLES: { value: UserRole; label: string }[] = [
  { value: 'student', label: 'Students' },
  { value: 'instructor', label: 'Instructors' },
  { value: 'applicant', label: 'Applicants' },
];

export function AdminAnnouncementsPage() {
  const { profile } = useAuth();
  const { data: programmes, loading: loadingProgrammes } = usePublishedProgrammes();
  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [severity, setSeverity] = useState<NotificationSeverity>('general');
  const [audienceMode, setAudienceMode] = useState<AudienceMode>('everyone');
  const [audienceRole, setAudienceRole] = useState<UserRole>('student');
  const [audienceProgrammeId, setAudienceProgrammeId] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [history, setHistory] = useState<AdminAnnouncement[]>([]);
  const [historyPage, setHistoryPage] = useState(0);
  const [historyPageSize, setHistoryPageSize] = useState(20);
  const [historyTotal, setHistoryTotal] = useState(0);
  const [loadingHistory, setLoadingHistory] = useState(true);
  const [historyError, setHistoryError] = useState<string | null>(null);
  const [retractingAnnouncement, setRetractingAnnouncement] = useState<AdminAnnouncement | null>(null);
  const [retractionReason, setRetractionReason] = useState('');
  const [retracting, setRetracting] = useState(false);

  const loadHistory = useCallback(async (targetPage = 0) => {
    setLoadingHistory(true);
    setHistoryError(null);
    try {
      const result = await getAdminAnnouncementHistory(targetPage);
      setHistory(result.items);
      setHistoryPage(result.page);
      setHistoryPageSize(result.pageSize);
      setHistoryTotal(result.total);
    } catch (loadError) {
      setHistoryError(
        loadError instanceof Error ? loadError.message : 'Unable to load announcement history.',
      );
    } finally {
      setLoadingHistory(false);
    }
  }, []);

  useEffect(() => {
    void loadHistory(0);
  }, [loadHistory]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (audienceMode === 'programme' && !audienceProgrammeId) {
      setError('Choose a programme, or switch the audience back to "Everyone" or "By role".');
      return;
    }

    setSending(true);
    setError(null);
    setMessage(null);

    try {
      const recipientCount = await createAnnouncement({
        title,
        body,
        severity,
        audienceRole: audienceMode === 'role' ? audienceRole : undefined,
        audienceProgrammeId: audienceMode === 'programme' ? audienceProgrammeId : undefined,
      });
      setMessage(`Announcement sent to ${recipientCount} recipient(s).`);
      setTitle('');
      setBody('');
      setSeverity('general');
      setAudienceMode('everyone');
      setAudienceRole('student');
      setAudienceProgrammeId('');
      await loadHistory(0);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Unable to send the announcement.');
    } finally {
      setSending(false);
    }
  }

  async function handleRetract(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!retractingAnnouncement) return;

    const reason = retractionReason.trim();
    if (reason.length < 3) {
      setHistoryError('Provide a retraction reason of at least 3 characters.');
      return;
    }

    setRetracting(true);
    setHistoryError(null);
    try {
      const removedCount = await retractAdminAnnouncement(retractingAnnouncement.id, reason);
      setMessage(
        `Announcement retracted. ${removedCount} recipient notification${removedCount === 1 ? '' : 's'} removed; the audit record was retained.`,
      );
      setRetractingAnnouncement(null);
      setRetractionReason('');
      await loadHistory(historyPage);
    } catch (retractError) {
      setHistoryError(
        retractError instanceof Error ? retractError.message : 'Unable to retract the announcement.',
      );
    } finally {
      setRetracting(false);
    }
  }

  function audienceLabel(announcement: AdminAnnouncement) {
    if (announcement.audience_kind === 'legacy_unknown') return 'Unknown (legacy broadcast)';
    if (announcement.audience_kind === 'programme') {
      return announcement.audience_programme_title ?? 'Former programme';
    }
    if (announcement.audience_kind === 'role') {
      return announcement.audience_role?.replace(/_/g, ' ') ?? 'Unknown role';
    }
    return 'Everyone';
  }

  function canRetract(announcement: AdminAnnouncement) {
    if (announcement.retracted_at || !profile) return false;
    return profile.role === 'super_admin' || announcement.actor_id === profile.id;
  }

  const totalHistoryPages = Math.max(1, Math.ceil(historyTotal / historyPageSize));

  return (
    <PageShell
      eyebrow="Admin"
      title="Announcements"
      description="Send a broadcast notification to a chosen audience. Recipients only receive it if their own notification preference allows it."
      backLink={{ label: 'Back to Admin Dashboard', to: '/admin' }}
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

        <fieldset className="space-y-3">
          <legend className="text-sm font-semibold text-slate-700 dark:text-slate-200">Audience</legend>
          <div className="grid gap-2 sm:grid-cols-3">
            {(
              [
                { value: 'everyone', label: 'Everyone' },
                { value: 'role', label: 'By role' },
                { value: 'programme', label: 'By programme' },
              ] as const
            ).map((option) => (
              <label
                key={option.value}
                className={[
                  'flex cursor-pointer items-center justify-center gap-2 rounded-md border px-3 py-2 text-sm font-semibold transition focus-within:ring-2 focus-within:ring-emerald-600 focus-within:ring-offset-2 dark:focus-within:ring-emerald-300 dark:focus-within:ring-offset-[#0B0F19]',
                  audienceMode === option.value
                    ? 'border-emerald-600 bg-emerald-50 text-emerald-800 dark:border-[#10B981]/60 dark:bg-[#10B981]/10 dark:text-[#10B981]'
                    : 'border-slate-200 text-slate-600 hover:bg-slate-50 dark:border-white/10 dark:text-slate-300 dark:hover:bg-white/5',
                ].join(' ')}
              >
                <input
                  type="radio"
                  name="audienceMode"
                  value={option.value}
                  checked={audienceMode === option.value}
                  onChange={() => setAudienceMode(option.value)}
                  className="sr-only"
                />
                {option.label}
              </label>
            ))}
          </div>

          {audienceMode === 'role' ? (
            <select
              value={audienceRole}
              onChange={(event) => setAudienceRole(event.target.value as UserRole)}
              aria-label="Announcement audience role"
              className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
            >
              {AUDIENCE_ROLES.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          ) : null}

          {audienceMode === 'programme' ? (
            <>
              <select
                value={audienceProgrammeId}
                onChange={(event) => setAudienceProgrammeId(event.target.value)}
                disabled={loadingProgrammes}
                required
                aria-label="Announcement audience programme"
                className="w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
              >
                <option value="">Choose a programme</option>
                {programmes.map((programme) => (
                  <option key={programme.id} value={programme.id}>
                    {programme.title}
                  </option>
                ))}
              </select>
              <p className="text-xs font-normal text-slate-500 dark:text-slate-400">
                Only actively enrolled, payment-verified students of this programme receive the announcement.
              </p>
            </>
          ) : null}
        </fieldset>

        <button
          type="submit"
          disabled={sending}
          className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#10B981] dark:text-[#0B0F19]"
        >
          <Megaphone className="h-4 w-4" aria-hidden="true" />
          {sending ? 'Sending...' : 'Send announcement'}
        </button>
      </form>

      <section className="mt-10 max-w-4xl" aria-labelledby="announcement-history-title">
        <div className="mb-4">
          <p className="text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
            Broadcast log
          </p>
          <h2 id="announcement-history-title" className="mt-1 text-2xl font-bold text-slate-950 dark:text-white">
            Announcement history
          </h2>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            Review previous broadcasts. Retraction removes recipient copies while retaining the audit record.
          </p>
        </div>

        {historyError ? <Alert tone="error">{historyError}</Alert> : null}

        {loadingHistory ? (
          <div className="rounded-xl border border-slate-200/70 bg-white p-6 text-sm text-slate-600 shadow-sm dark:border-white/[0.05] dark:bg-[#161F30]/80 dark:text-slate-300">
            Loading announcement history...
          </div>
        ) : history.length === 0 ? (
          <EmptyState icon={History} title="No announcements yet" description="Announcements you send will appear here." />
        ) : (
          <div className="space-y-3">
            {history.map((announcement) => {
              const showRetractionForm = retractingAnnouncement?.id === announcement.id;

              return (
                <article
                  key={announcement.id}
                  className="rounded-xl border border-slate-200/70 bg-white p-5 shadow-sm dark:border-white/[0.05] dark:bg-[#161F30]/80"
                >
                  <div className="flex flex-col gap-4 sm:flex-row sm:items-start">
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-[#10B981]/10 dark:text-[#10B981]">
                      <Megaphone className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <h3 className="font-bold text-slate-950 dark:text-white">{announcement.title}</h3>
                        <span className="rounded-full bg-slate-100 px-2 py-0.5 text-xs font-semibold capitalize text-slate-600 dark:bg-white/[0.06] dark:text-slate-300">
                          {announcement.severity}
                        </span>
                        {announcement.retracted_at ? (
                          <span className="rounded-full bg-red-50 px-2 py-0.5 text-xs font-semibold text-red-700 dark:bg-red-500/10 dark:text-red-300">
                            Retracted
                          </span>
                        ) : null}
                      </div>
                      <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-slate-600 dark:text-slate-300">
                        {announcement.body}
                      </p>
                      <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-xs text-slate-500 dark:text-slate-400">
                        <span>Audience: {audienceLabel(announcement)}</span>
                        <span>{announcement.recipient_count} recipient(s)</span>
                        <span>Sent by {announcement.actor_name}</span>
                        <time dateTime={announcement.created_at}>
                          {new Intl.DateTimeFormat('en-NG', { dateStyle: 'medium', timeStyle: 'short' }).format(
                            new Date(announcement.created_at),
                          )}
                        </time>
                      </div>
                      {announcement.retracted_at ? (
                        <div className="mt-3 rounded-lg border border-red-100 bg-red-50 p-3 text-xs text-red-800 dark:border-red-400/20 dark:bg-red-500/10 dark:text-red-200">
                          Retracted by {announcement.retracted_by_name ?? 'a former administrator'}: {announcement.retraction_reason}
                        </div>
                      ) : null}
                    </div>
                    {canRetract(announcement) ? (
                      <button
                        type="button"
                        onClick={() => {
                          setRetractingAnnouncement(announcement);
                          setRetractionReason('');
                          setHistoryError(null);
                        }}
                        className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-lg border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50 focus:outline-none focus-visible:ring-2 focus-visible:ring-red-600 focus-visible:ring-offset-2 dark:border-red-400/20 dark:text-red-300 dark:hover:bg-red-500/10 dark:focus-visible:ring-offset-[#161F30]"
                      >
                        <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                        Retract
                      </button>
                    ) : null}
                  </div>

                  {showRetractionForm ? (
                    <form onSubmit={handleRetract} className="mt-4 space-y-3 border-t border-slate-200 pt-4 dark:border-white/10">
                      <label className="block text-sm font-semibold text-slate-700 dark:text-slate-200">
                        Reason for retracting this announcement
                        <textarea
                          value={retractionReason}
                          onChange={(event) => setRetractionReason(event.target.value)}
                          minLength={3}
                          maxLength={500}
                          rows={3}
                          required
                          autoFocus
                          className="mt-2 w-full rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-red-500 focus:ring-4 focus:ring-red-100 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100 dark:focus:ring-red-500/20"
                        />
                      </label>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Recipient copies will be removed, but this history record and your reason will remain.
                      </p>
                      <div className="flex flex-wrap gap-2">
                        <button
                          type="submit"
                          disabled={retracting}
                          className="rounded-lg bg-red-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-red-600 disabled:opacity-50"
                        >
                          {retracting ? 'Retracting...' : 'Confirm retraction'}
                        </button>
                        <button
                          type="button"
                          disabled={retracting}
                          onClick={() => {
                            setRetractingAnnouncement(null);
                            setRetractionReason('');
                          }}
                          className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 dark:border-white/15 dark:text-slate-200"
                        >
                          Cancel
                        </button>
                      </div>
                    </form>
                  ) : null}
                </article>
              );
            })}
          </div>
        )}

        {totalHistoryPages > 1 ? (
          <div className="mt-5 flex items-center justify-between gap-3">
            <button
              type="button"
              onClick={() => void loadHistory(historyPage - 1)}
              disabled={loadingHistory || historyPage <= 0}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50 dark:border-white/15 dark:text-slate-200"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Page {historyPage + 1} of {totalHistoryPages}
            </span>
            <button
              type="button"
              onClick={() => void loadHistory(historyPage + 1)}
              disabled={loadingHistory || historyPage + 1 >= totalHistoryPages}
              className="rounded-lg border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-50 dark:border-white/15 dark:text-slate-200"
            >
              Next
            </button>
          </div>
        ) : null}
      </section>
    </PageShell>
  );
}

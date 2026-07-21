import { Mail, Plus } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import { NewConversationPicker } from '../../components/messages/NewConversationPicker';
import { getConversations } from '../../services/messaging.service';
import type { Conversation } from '../../types/messaging';

function timeAgo(isoDate: string) {
  const seconds = Math.floor((Date.now() - new Date(isoDate).getTime()) / 1000);
  if (seconds < 60) return 'just now';
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function MessagesPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Conversation[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [showPicker, setShowPicker] = useState(false);

  const loadPage = useCallback(async (targetPage: number) => {
    const result = await getConversations(targetPage);
    setItems(result.items);
    setTotal(result.total);
    setPage(result.page);
    setPageSize(result.pageSize);
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    loadPage(0)
      .catch((loadError) => mounted && setError(loadError instanceof Error ? loadError.message : 'Unable to load your messages.'))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, [loadPage]);

  async function goToPage(targetPage: number) {
    setError(null);
    try {
      await loadPage(targetPage);
    } catch (pageError) {
      setError(pageError instanceof Error ? pageError.message : 'Unable to load that page.');
    }
  }

  if (loading) return <LoadingState title="Loading messages" description="Fetching your conversations." />;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));

  return (
    <PageShell eyebrow="Your account" title="Messages" description="Private conversations with your course instructor or an administrator.">
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        <div className="flex justify-end">
          <button
            type="button"
            onClick={() => setShowPicker(true)}
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-emerald-600 dark:bg-[#10B981] dark:text-[#0B0F19]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            New message
          </button>
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={Mail}
            title="No conversations yet"
            description="Start a conversation with your course instructor or an administrator."
          />
        ) : (
          <div className="space-y-3">
            {items.map((conversation) => (
              <button
                key={conversation.id}
                type="button"
                onClick={() => navigate(`/messages/${conversation.id}`)}
                className={[
                  'flex w-full items-center gap-4 rounded-xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5',
                  conversation.unread
                    ? 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/[0.06]'
                    : 'border-slate-200/70 bg-white dark:border-white/[0.05] dark:bg-[#161F30]/80',
                ].join(' ')}
              >
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-[#10B981]/10 dark:text-[#10B981]">
                  <Mail className="h-5 w-5" aria-hidden="true" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <p className="truncate font-bold text-slate-950 dark:text-white">
                      {conversation.other_participant?.full_name || 'User'}
                    </p>
                    {conversation.unread ? (
                      <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-[#10B981]/15 dark:text-[#10B981]">
                        Unread
                      </span>
                    ) : null}
                  </div>
                  {conversation.last_message_preview ? (
                    <p className="mt-1 truncate text-sm text-slate-500 dark:text-slate-400">
                      {conversation.last_message_preview}
                    </p>
                  ) : null}
                  <p className="mt-1 text-xs text-slate-400 dark:text-slate-500">
                    {timeAgo(conversation.last_message_at)}
                  </p>
                </div>
              </button>
            ))}
          </div>
        )}

        {totalPages > 1 ? (
          <div className="flex items-center justify-between gap-3 pt-2">
            <button
              type="button"
              onClick={() => goToPage(page - 1)}
              disabled={page <= 0}
              className="rounded-full border border-slate-200/80 px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-200"
            >
              Previous
            </button>
            <span className="text-sm text-slate-500 dark:text-slate-400">
              Page {page + 1} of {totalPages}
            </span>
            <button
              type="button"
              onClick={() => goToPage(page + 1)}
              disabled={page + 1 >= totalPages}
              className="rounded-full border border-slate-200/80 px-4 py-2 text-sm font-semibold text-slate-700 disabled:cursor-not-allowed disabled:opacity-50 dark:border-white/10 dark:text-slate-200"
            >
              Next
            </button>
          </div>
        ) : null}
      </div>

      {showPicker ? (
        <NewConversationPicker
          onClose={() => setShowPicker(false)}
          onStarted={(conversationId) => navigate(`/messages/${conversationId}`)}
        />
      ) : null}
    </PageShell>
  );
}

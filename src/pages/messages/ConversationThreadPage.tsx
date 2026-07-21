import { type FormEvent, useCallback, useEffect, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import {
  getConversation,
  getMessages,
  markConversationRead,
  sendMessage,
  subscribeToMessages,
} from '../../services/messaging.service';
import type { Conversation, Message } from '../../types/messaging';

// Merges a freshly-fetched page of messages into what's already loaded,
// de-duplicating by id and re-sorting ascending. Used for the initial
// load, the realtime refresh, and the post-send refresh -- all of which
// only ever re-fetch the NEWEST page (page 0), so a plain merge (rather
// than a replace) is what keeps any earlier "load older" history intact.
function mergeMessages(existing: Message[], incoming: Message[]): Message[] {
  const byId = new Map(existing.map((message) => [message.id, message]));
  for (const message of incoming) {
    byId.set(message.id, message);
  }
  return Array.from(byId.values()).sort(
    (a, b) => new Date(a.created_at).getTime() - new Date(b.created_at).getTime(),
  );
}

export function ConversationThreadPage() {
  const { conversationId } = useParams();
  const { profile } = useAuth();
  const [conversation, setConversation] = useState<Conversation | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [body, setBody] = useState('');
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loadingOlder, setLoadingOlder] = useState(false);
  const [oldestPageLoaded, setOldestPageLoaded] = useState(0);
  const [totalMessages, setTotalMessages] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const bottomRef = useRef<HTMLDivElement>(null);
  const hasMoreOlder = (oldestPageLoaded + 1) * pageSize < totalMessages;

  const loadThread = useCallback(async () => {
    if (!conversationId) return;
    const [conversationResult, messagesResult] = await Promise.all([
      getConversation(conversationId),
      getMessages(conversationId, 0),
    ]);
    setConversation(conversationResult);
    setMessages(messagesResult.items);
    setOldestPageLoaded(0);
    setTotalMessages(messagesResult.total);
    setPageSize(messagesResult.pageSize);
    await markConversationRead(conversationId);
  }, [conversationId]);

  useEffect(() => {
    if (!conversationId) {
      setError('Conversation ID is missing.');
      setLoading(false);
      return;
    }

    let mounted = true;
    loadThread()
      .catch((loadError) => mounted && setError(loadError instanceof Error ? loadError.message : 'Unable to load this conversation.'))
      .finally(() => mounted && setLoading(false));

    return () => {
      mounted = false;
    };
  }, [conversationId, loadThread]);

  useEffect(() => {
    if (!conversationId) return;

    let active = true;
    const cleanupSubscription = subscribeToMessages(() => {
      if (!active) return;
      getMessages(conversationId, 0)
        .then((result) => {
          if (!active) return;
          setMessages((current) => mergeMessages(current, result.items));
          setTotalMessages(result.total);
        })
        .catch(() => {
          /* non-fatal: live refresh failed, next manual reload will catch up */
        });
    });

    return () => {
      active = false;
      cleanupSubscription();
    };
  }, [conversationId]);

  // Keyed on the newest message's id (not messages.length) so that
  // "load older" -- which only prepends earlier history and never changes
  // which message is last -- does not yank the reader's scroll position
  // away from what they just asked to see.
  const lastMessageId = messages[messages.length - 1]?.id;

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lastMessageId]);

  async function handleLoadOlder() {
    if (!conversationId || loadingOlder || !hasMoreOlder) return;
    setLoadingOlder(true);
    setError(null);
    try {
      const nextPage = oldestPageLoaded + 1;
      const result = await getMessages(conversationId, nextPage);
      setMessages((current) => mergeMessages(current, result.items));
      setOldestPageLoaded(nextPage);
      setTotalMessages(result.total);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load older messages.');
    } finally {
      setLoadingOlder(false);
    }
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (!conversationId || !body.trim()) return;

    setSending(true);
    setError(null);
    try {
      await sendMessage(conversationId, body);
      setBody('');
      const result = await getMessages(conversationId, 0);
      setMessages((current) => mergeMessages(current, result.items));
      setTotalMessages(result.total);
    } catch (sendError) {
      setError(sendError instanceof Error ? sendError.message : 'Unable to send the message.');
    } finally {
      setSending(false);
    }
  }

  if (loading) return <LoadingState title="Loading conversation" description="Fetching your messages." />;

  if (!conversation) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10">
        <Alert tone="error">{error ?? 'This conversation is unavailable.'}</Alert>
      </section>
    );
  }

  return (
    <PageShell
      eyebrow="Messages"
      title={conversation.other_participant?.full_name || 'Conversation'}
      description="Private conversation."
    >
      <div className="space-y-5">
        <Link to="/messages" className="text-sm font-semibold text-brand-700 hover:underline dark:text-emerald-300">
          Back to messages
        </Link>
        {error ? <Alert tone="error">{error}</Alert> : null}

        <div className="space-y-3 rounded-xl border border-slate-200/70 bg-white p-5 dark:border-white/[0.05] dark:bg-[#161F30]/80">
          {hasMoreOlder ? (
            <div className="flex justify-center pb-2">
              <button
                type="button"
                onClick={handleLoadOlder}
                disabled={loadingOlder}
                className="rounded-full border border-slate-200/80 px-4 py-1.5 text-xs font-semibold text-slate-600 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:text-slate-300"
              >
                {loadingOlder ? 'Loading...' : 'Load older messages'}
              </button>
            </div>
          ) : null}
          {messages.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              No messages yet. Say hello.
            </p>
          ) : (
            messages.map((message) => {
              const isOwn = message.sender_id === profile?.id;
              return (
                <div key={message.id} className={`flex ${isOwn ? 'justify-end' : 'justify-start'}`}>
                  <div
                    className={[
                      'max-w-[75%] rounded-2xl px-4 py-2 text-sm',
                      isOwn
                        ? 'bg-emerald-700 text-white dark:bg-[#10B981] dark:text-[#0B0F19]'
                        : 'bg-slate-100 text-slate-800 dark:bg-white/[0.06] dark:text-slate-100',
                    ].join(' ')}
                  >
                    <p className="whitespace-pre-wrap break-words">{message.body}</p>
                    <p className={`mt-1 text-[10px] ${isOwn ? 'text-emerald-100' : 'text-slate-400 dark:text-slate-500'}`}>
                      {new Date(message.created_at).toLocaleString()}
                    </p>
                  </div>
                </div>
              );
            })
          )}
          <div ref={bottomRef} />
        </div>

        <form onSubmit={handleSubmit} className="flex gap-2">
          <textarea
            value={body}
            onChange={(event) => setBody(event.target.value)}
            required
            maxLength={4000}
            rows={2}
            placeholder="Write a message..."
            className="flex-1 rounded-md border border-slate-200 bg-white px-3 py-2 text-slate-900 outline-none focus:border-brand-600 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-[#0B0F19] dark:text-slate-100"
          />
          <button
            type="submit"
            disabled={sending || !body.trim()}
            className="rounded-full bg-emerald-700 px-5 py-2 text-sm font-semibold text-white shadow-sm disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#10B981] dark:text-[#0B0F19]"
          >
            {sending ? 'Sending...' : 'Send'}
          </button>
        </form>
      </div>
    </PageShell>
  );
}

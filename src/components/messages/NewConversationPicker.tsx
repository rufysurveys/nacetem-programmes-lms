import { UserPlus, X } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { Alert } from '../ui/Alert';
import { LoadingState } from '../ui/LoadingState';
import { getMessagingContacts, startConversation } from '../../services/messaging.service';
import type { MessagingContact } from '../../types/messaging';

type NewConversationPickerProps = {
  onClose: () => void;
  onStarted: (conversationId: string) => void;
};

const FOCUSABLE_SELECTOR =
  'a[href], button:not([disabled]), textarea, input, select, [tabindex]:not([tabindex="-1"])';

export function NewConversationPicker({ onClose, onStarted }: NewConversationPickerProps) {
  const [contacts, setContacts] = useState<MessagingContact[]>([]);
  const [loading, setLoading] = useState(true);
  const [starting, setStarting] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const dialogRef = useRef<HTMLDivElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    let mounted = true;
    getMessagingContacts()
      .then((result) => mounted && setContacts(result))
      .catch((loadError) => mounted && setError(loadError instanceof Error ? loadError.message : 'Unable to load contacts.'))
      .finally(() => mounted && setLoading(false));
    return () => {
      mounted = false;
    };
  }, []);

  useEffect(() => {
    const previouslyFocused = document.activeElement as HTMLElement | null;
    closeButtonRef.current?.focus();

    function handleKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        event.preventDefault();
        onClose();
        return;
      }

      if (event.key !== 'Tab' || !dialogRef.current) return;

      const focusable = Array.from(dialogRef.current.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR));
      if (focusable.length === 0) return;

      const first = focusable[0];
      const last = focusable[focusable.length - 1];

      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      previouslyFocused?.focus();
    };
  }, [onClose]);

  async function handleSelect(contact: MessagingContact) {
    setStarting(contact.id);
    setError(null);
    try {
      const conversationId = await startConversation(contact.id);
      onStarted(conversationId);
    } catch (startError) {
      setError(startError instanceof Error ? startError.message : 'Unable to start the conversation.');
      setStarting(null);
    }
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4" role="dialog" aria-modal="true" aria-label="Start a new conversation">
      <div ref={dialogRef} className="w-full max-w-md rounded-xl border border-slate-200/70 bg-white p-5 shadow-xl dark:border-white/10 dark:bg-[#161F30]">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-slate-950 dark:text-white">New message</h2>
          <button
            ref={closeButtonRef}
            type="button"
            onClick={onClose}
            aria-label="Close"
            className="rounded-full p-1.5 text-slate-500 hover:bg-slate-100 dark:text-slate-400 dark:hover:bg-white/10"
          >
            <X className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        <div className="mt-4">
          {error ? <Alert tone="error">{error}</Alert> : null}
          {loading ? (
            <LoadingState title="Loading contacts" description="Fetching who you can message." />
          ) : contacts.length === 0 ? (
            <p className="py-6 text-center text-sm text-slate-500 dark:text-slate-400">
              You don&apos;t have anyone to message yet.
            </p>
          ) : (
            <ul className="max-h-80 space-y-1 overflow-y-auto">
              {contacts.map((contact) => (
                <li key={contact.id}>
                  <button
                    type="button"
                    disabled={starting !== null}
                    onClick={() => handleSelect(contact)}
                    className="flex w-full items-center gap-3 rounded-lg px-3 py-2 text-left transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:hover:bg-white/5"
                  >
                    <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-[#10B981]/10 dark:text-[#10B981]">
                      <UserPlus className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="min-w-0">
                      <p className="truncate font-semibold text-slate-950 dark:text-white">
                        {contact.full_name || 'User'}
                      </p>
                      <p className="truncate text-xs text-slate-500 dark:text-slate-400">{contact.context}</p>
                    </span>
                  </button>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </div>
  );
}

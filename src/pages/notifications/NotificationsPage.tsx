import { Bell, MessageCircle, Megaphone, ShieldAlert } from 'lucide-react';
import { useCallback, useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { EmptyState } from '../../components/ui/EmptyState';
import { LoadingState } from '../../components/ui/LoadingState';
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
} from '../../services/notification.service';
import type { Notification, NotificationType } from '../../types/notification';

const typeIcon: Record<NotificationType, typeof Bell> = {
  forum_reply: MessageCircle,
  forum_moderation: ShieldAlert,
  announcement: Megaphone,
};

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

export function NotificationsPage() {
  const navigate = useNavigate();
  const [items, setItems] = useState<Notification[]>([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(0);
  const [pageSize, setPageSize] = useState(20);
  const [loading, setLoading] = useState(true);
  const [working, setWorking] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadPage = useCallback(async (targetPage: number) => {
    const result = await getNotifications(targetPage);
    setItems(result.items);
    setTotal(result.total);
    setPage(result.page);
    setPageSize(result.pageSize);
  }, []);

  useEffect(() => {
    let mounted = true;
    setLoading(true);
    loadPage(0)
      .catch((loadError) => mounted && setError(loadError instanceof Error ? loadError.message : 'Unable to load notifications.'))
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

  async function handleOpen(notification: Notification) {
    if (!notification.is_read) {
      try {
        await markNotificationRead(notification.id);
        setItems((current) =>
          current.map((item) => (item.id === notification.id ? { ...item, is_read: true } : item)),
        );
      } catch {
        /* non-fatal: still navigate even if marking read failed */
      }
    }

    if (notification.link_path) {
      navigate(notification.link_path);
    }
  }

  async function handleMarkAllRead() {
    setWorking(true);
    setError(null);
    try {
      await markAllNotificationsRead();
      setItems((current) => current.map((item) => ({ ...item, is_read: true })));
    } catch (markError) {
      setError(markError instanceof Error ? markError.message : 'Unable to mark all as read.');
    } finally {
      setWorking(false);
    }
  }

  if (loading) return <LoadingState title="Loading notifications" description="Fetching your notifications." />;

  const totalPages = Math.max(1, Math.ceil(total / pageSize));
  const hasUnread = items.some((item) => !item.is_read);

  return (
    <PageShell eyebrow="Your account" title="Notifications" description="Stay up to date on activity that concerns you.">
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}

        {hasUnread ? (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={handleMarkAllRead}
              disabled={working}
              className="rounded-full border border-slate-200/80 bg-white px-4 py-2 text-sm font-semibold text-slate-700 shadow-sm transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/10"
            >
              Mark all as read
            </button>
          </div>
        ) : null}

        {items.length === 0 ? (
          <EmptyState
            icon={Bell}
            title="No notifications yet"
            description="Activity that concerns you, like replies to your forum topics or announcements, will show up here."
          />
        ) : (
          <div className="space-y-3">
            {items.map((notification) => {
              const Icon = typeIcon[notification.type];
              return (
                <button
                  key={notification.id}
                  type="button"
                  onClick={() => handleOpen(notification)}
                  className={[
                    'flex w-full items-start gap-4 rounded-xl border p-5 text-left shadow-sm transition hover:-translate-y-0.5',
                    notification.is_read
                      ? 'border-slate-200/70 bg-white dark:border-white/[0.05] dark:bg-[#161F30]/80'
                      : 'border-emerald-200 bg-emerald-50/60 dark:border-emerald-500/30 dark:bg-emerald-500/[0.06]',
                  ].join(' ')}
                >
                  <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-emerald-50 text-emerald-700 dark:bg-[#10B981]/10 dark:text-[#10B981]">
                    <Icon className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <p className="font-bold text-slate-950 dark:text-white">{notification.title}</p>
                      {!notification.is_read ? (
                        <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs font-semibold text-emerald-800 dark:bg-[#10B981]/15 dark:text-[#10B981]">
                          Unread
                        </span>
                      ) : null}
                    </div>
                    <p className="mt-1 line-clamp-2 text-sm text-slate-600 dark:text-slate-400">{notification.body}</p>
                    <p className="mt-2 text-xs text-slate-400 dark:text-slate-500">{timeAgo(notification.created_at)}</p>
                  </div>
                </button>
              );
            })}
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

        <p className="text-center text-xs text-slate-400 dark:text-slate-500">
          Manage which notifications you receive in your{' '}
          <Link to="/profile" className="font-semibold text-brand-700 hover:underline dark:text-emerald-300">
            profile settings
          </Link>
          .
        </p>
      </div>
    </PageShell>
  );
}

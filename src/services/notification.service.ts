import { supabase } from '../lib/supabase/client';
import type { Paginated } from '../types/forum';
import type {
  AdminAnnouncement,
  Notification,
  NotificationSeverity,
} from '../types/notification';
import type { UserRole } from '../types/auth';

const PAGE_SIZE = 20;

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

async function currentUserId() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('You must be signed in to view notifications.');
  return data.user.id;
}

export async function getNotifications(page = 0): Promise<Paginated<Notification>> {
  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error, count } = await requireSupabase()
    .from('notifications')
    .select('*, actor:profiles!notifications_actor_id_fkey(id,full_name)', { count: 'exact' })
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  return {
    items: (data ?? []) as unknown as Notification[],
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
  };
}

export async function getUnreadCount(): Promise<number> {
  const { count, error } = await requireSupabase()
    .from('notifications')
    .select('id', { count: 'exact', head: true })
    .eq('is_read', false);

  if (error) throw error;
  return count ?? 0;
}

export async function markNotificationRead(id: string): Promise<void> {
  const { error } = await requireSupabase()
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('id', id);

  if (error) throw error;
}

export async function markAllNotificationsRead(): Promise<void> {
  const { error } = await requireSupabase()
    .from('notifications')
    .update({ is_read: true, read_at: new Date().toISOString() })
    .eq('is_read', false);

  if (error) throw error;
}

export function subscribeToNotifications(onChange: () => void): () => void {
  const client = requireSupabase();
  const channel = client.channel('notifications-changes');

  currentUserId()
    .then((userId) => {
      channel
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifications',
            filter: `recipient_id=eq.${userId}`,
          },
          () => onChange(),
        )
        .subscribe();
    })
    .catch(() => {
      /* not signed in; nothing to subscribe to */
    });

  return () => {
    client.removeChannel(channel);
  };
}

export async function createAnnouncement(values: {
  title: string;
  body: string;
  severity: NotificationSeverity;
  audienceRole?: UserRole;
  audienceProgrammeId?: string;
}): Promise<number> {
  const { data, error } = await requireSupabase().rpc('create_admin_announcement', {
    p_title: values.title.trim(),
    p_body: values.body.trim(),
    p_severity: values.severity,
    p_audience_role: values.audienceRole ?? null,
    p_audience_programme_id: values.audienceProgrammeId ?? null,
  });

  if (error) throw error;
  return (data ?? 0) as number;
}

export async function getAdminAnnouncementHistory(
  page = 0,
): Promise<Paginated<AdminAnnouncement>> {
  const { data, error } = await requireSupabase().rpc('get_admin_announcement_history', {
    p_page: page,
    p_page_size: PAGE_SIZE,
  });

  if (error) throw error;
  const rows = (data ?? []) as (AdminAnnouncement & { total_count: number })[];

  return {
    items: rows,
    total: rows[0]?.total_count ?? 0,
    page,
    pageSize: PAGE_SIZE,
  };
}

export async function retractAdminAnnouncement(id: string, reason: string): Promise<number> {
  const { data, error } = await requireSupabase().rpc('retract_admin_announcement', {
    p_announcement_id: id,
    p_reason: reason.trim(),
  });

  if (error) throw error;
  return (data ?? 0) as number;
}

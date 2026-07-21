import { supabase } from '../lib/supabase/client';
import type { Paginated } from '../types/forum';
import type { Conversation, Message, MessagingContact } from '../types/messaging';

const PAGE_SIZE = 20;

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

async function currentUserId() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('You must be signed in to use messaging.');
  return data.user.id;
}

type ConversationRow = {
  id: string;
  created_at: string;
  last_message_at: string;
  participants: Array<{
    user_id: string;
    last_read_at: string | null;
    profile: { id: string; full_name: string | null } | null;
  }>;
  messages: Array<{ body: string; created_at: string }>;
};

export async function getConversations(page = 0): Promise<Paginated<Conversation>> {
  const userId = await currentUserId();
  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error, count } = await requireSupabase()
    .from('conversations')
    .select(
      'id, created_at, last_message_at, participants:conversation_participants(user_id, last_read_at, profile:profiles(id, full_name)), messages(body, created_at)',
      { count: 'exact' },
    )
    .order('last_message_at', { ascending: false })
    .order('created_at', { ascending: false, foreignTable: 'messages' })
    .limit(1, { foreignTable: 'messages' })
    .range(from, to);

  if (error) throw error;

  const items = ((data ?? []) as unknown as ConversationRow[]).map((row) => {
    const own = row.participants.find((p) => p.user_id === userId);
    const other = row.participants.find((p) => p.user_id !== userId);
    const lastReadAt = own?.last_read_at ?? null;

    return {
      id: row.id,
      created_at: row.created_at,
      last_message_at: row.last_message_at,
      other_participant: other?.profile ?? null,
      last_read_at: lastReadAt,
      unread: !lastReadAt || new Date(row.last_message_at) > new Date(lastReadAt),
      last_message_preview: row.messages?.[0]?.body ?? null,
    };
  });

  return { items, total: count ?? 0, page, pageSize: PAGE_SIZE };
}

export async function getConversation(conversationId: string): Promise<Conversation | null> {
  const userId = await currentUserId();

  const { data, error } = await requireSupabase()
    .from('conversations')
    .select(
      'id, created_at, last_message_at, participants:conversation_participants(user_id, last_read_at, profile:profiles(id, full_name))',
    )
    .eq('id', conversationId)
    .maybeSingle();

  if (error) throw error;
  if (!data) return null;

  const row = data as unknown as ConversationRow;
  const own = row.participants.find((p) => p.user_id === userId);
  const other = row.participants.find((p) => p.user_id !== userId);
  const lastReadAt = own?.last_read_at ?? null;

  return {
    id: row.id,
    created_at: row.created_at,
    last_message_at: row.last_message_at,
    other_participant: other?.profile ?? null,
    last_read_at: lastReadAt,
    unread: !lastReadAt || new Date(row.last_message_at) > new Date(lastReadAt),
  };
}

// H-01 fix: page 0 is always the NEWEST PAGE_SIZE messages (not the
// oldest) -- ordering by created_at DESCENDING for the range, then
// reversing back to ascending for display. Higher page numbers step
// further into the past ("load older messages"). Previously this ordered
// ascending from page 0, so once a thread passed PAGE_SIZE messages the
// oldest slice was all that was ever fetched and new messages silently
// stopped appearing.
export async function getMessages(conversationId: string, page = 0): Promise<Paginated<Message>> {
  const from = page * PAGE_SIZE;
  const to = from + PAGE_SIZE - 1;

  const { data, error, count } = await requireSupabase()
    .from('messages')
    .select('*, sender:profiles(id, full_name)', { count: 'exact' })
    .eq('conversation_id', conversationId)
    .order('created_at', { ascending: false })
    .range(from, to);

  if (error) throw error;

  const items = ((data ?? []) as unknown as Message[]).slice().reverse();

  return {
    items,
    total: count ?? 0,
    page,
    pageSize: PAGE_SIZE,
  };
}

export async function sendMessage(conversationId: string, body: string): Promise<void> {
  const userId = await currentUserId();
  const { error } = await requireSupabase()
    .from('messages')
    .insert({ conversation_id: conversationId, sender_id: userId, body: body.trim() });

  if (error) throw error;
}

export async function startConversation(otherUserId: string): Promise<string> {
  const { data, error } = await requireSupabase().rpc('start_conversation', {
    p_other_user_id: otherUserId,
  });

  if (error) throw error;
  return data as string;
}

export async function markConversationRead(conversationId: string): Promise<void> {
  const userId = await currentUserId();
  const { error } = await requireSupabase()
    .from('conversation_participants')
    .update({ last_read_at: new Date().toISOString() })
    .eq('conversation_id', conversationId)
    .eq('user_id', userId);

  if (error) throw error;
}

export async function getUnreadMessageCount(): Promise<number> {
  const { data, error } = await requireSupabase()
    .from('conversations')
    .select('last_message_at, participants:conversation_participants(user_id, last_read_at)');

  if (error) throw error;

  const userId = await currentUserId();
  const rows = (data ?? []) as unknown as ConversationRow[];

  return rows.reduce((count, row) => {
    const own = row.participants.find((p) => p.user_id === userId);
    const lastReadAt = own?.last_read_at ?? null;
    const unread = !lastReadAt || new Date(row.last_message_at) > new Date(lastReadAt);
    return unread ? count + 1 : count;
  }, 0);
}

export async function getMessagingContacts(): Promise<MessagingContact[]> {
  const { data, error } = await requireSupabase().rpc('get_messaging_contacts');
  if (error) throw error;
  return (data ?? []) as MessagingContact[];
}

export function subscribeToMessages(onChange: () => void): () => void {
  const client = requireSupabase();
  // Multiple independent subscribers (the Header's MessagesBell and a
  // thread page) can be mounted at once. Supabase returns the SAME channel
  // instance for a repeated channel name, and adding new .on() handlers to
  // an already-subscribed channel throws -- so each caller needs its own
  // uniquely-named channel, not one shared name.
  const channel = client.channel(`messages-changes:${crypto.randomUUID()}`);

  channel
    .on('postgres_changes', { event: '*', schema: 'public', table: 'messages' }, () => onChange())
    .on(
      'postgres_changes',
      { event: '*', schema: 'public', table: 'conversation_participants' },
      () => onChange(),
    );

  channel.subscribe();

  let removed = false;

  return () => {
    if (removed) return;
    removed = true;
    void client.removeChannel(channel);
  };
}

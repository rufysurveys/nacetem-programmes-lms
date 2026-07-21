export type MessagingParticipant = {
  id: string;
  full_name: string | null;
};

export type Conversation = {
  id: string;
  created_at: string;
  last_message_at: string;
  other_participant: MessagingParticipant | null;
  last_read_at: string | null;
  unread: boolean;
  last_message_preview?: string | null;
};

export type Message = {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
  sender?: MessagingParticipant | null;
};

export type MessagingContact = {
  id: string;
  full_name: string | null;
  role: string;
  context: string;
};

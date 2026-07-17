export type NotificationType = 'forum_reply' | 'forum_moderation' | 'announcement';
export type NotificationSeverity = 'important' | 'general';

export type NotificationActor = {
  id: string;
  full_name: string | null;
};

export type Notification = {
  id: string;
  recipient_id: string;
  actor_id: string | null;
  type: NotificationType;
  severity: NotificationSeverity;
  title: string;
  body: string;
  link_path: string | null;
  is_read: boolean;
  read_at: string | null;
  created_at: string;
  actor?: NotificationActor | null;
};

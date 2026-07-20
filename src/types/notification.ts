import type { UserRole } from './auth';

export type NotificationType = 'forum_reply' | 'forum_moderation' | 'announcement';
export type NotificationSeverity = 'important' | 'general';
export type AnnouncementAudienceKind = 'everyone' | 'role' | 'programme' | 'legacy_unknown';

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

export type AdminAnnouncement = {
  id: string;
  title: string;
  body: string;
  severity: NotificationSeverity;
  audience_kind: AnnouncementAudienceKind;
  audience_role: UserRole | null;
  audience_programme_id: string | null;
  audience_programme_title: string | null;
  recipient_count: number;
  actor_id: string | null;
  actor_name: string;
  created_at: string;
  retracted_at: string | null;
  retracted_by: string | null;
  retracted_by_name: string | null;
  retraction_reason: string | null;
};

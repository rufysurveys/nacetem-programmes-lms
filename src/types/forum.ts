export type ForumTopicStatus = 'open' | 'locked' | 'archived' | 'removed';
export type ForumReplyStatus = 'published' | 'removed';

export type ForumAuthor = {
  id: string;
  full_name: string | null;
};

export type ForumCategory = {
  id: string;
  name: string;
  slug: string;
  description: string;
  sort_order: number;
  is_active: boolean;
};

export type ForumTopic = {
  id: string;
  course_id: string;
  category_id: string;
  author_id: string;
  title: string;
  body: string;
  status: ForumTopicStatus;
  is_pinned: boolean;
  created_at: string;
  updated_at: string;
  author?: ForumAuthor | null;
  category?: Pick<ForumCategory, 'id' | 'name' | 'slug'> | null;
  reply_count?: Array<{ count: number }>;
  read_markers?: Array<{ last_read_at: string }>;
};

export type ForumReply = {
  id: string;
  topic_id: string;
  author_id: string;
  body: string;
  status: ForumReplyStatus;
  created_at: string;
  updated_at: string;
  author?: ForumAuthor | null;
};

export type ForumTopicDetail = ForumTopic;

export type Paginated<T> = {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
};

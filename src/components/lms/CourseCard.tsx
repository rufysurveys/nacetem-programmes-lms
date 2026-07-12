import { BookOpenCheck, MessageCircle, PlayCircle, Settings2 } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Badge } from '../ui/Badge';
import { Card, CardFooter } from '../ui/Card';
import { Progress } from '../ui/Progress';

type CourseCardAction = 'Continue' | 'View' | 'Manage';

type CourseCardProps = {
  title: string;
  category?: string;
  description: string;
  imageUrl?: string | null;
  /** Meaningful alt text for imageUrl. Omit only when the image is purely decorative (the default). */
  imageAlt?: string;
  moduleCount: number;
  lessonCount: number;
  progressPercent?: number;
  isPublished?: boolean;
  isTemporaryContent?: boolean;
  actionLabel: CourseCardAction;
  actionHref: string;
  /** When set, renders a secondary "Forum" link so the course discussion is reachable without opening the course first. */
  forumHref?: string;
};

const actionIcon: Record<CourseCardAction, typeof PlayCircle> = {
  Continue: PlayCircle,
  View: BookOpenCheck,
  Manage: Settings2,
};

export function CourseCard({
  title,
  category,
  description,
  imageUrl,
  imageAlt = '',
  moduleCount,
  lessonCount,
  progressPercent,
  isPublished,
  isTemporaryContent,
  actionLabel,
  actionHref,
  forumHref,
}: CourseCardProps) {
  const ActionIcon = actionIcon[actionLabel];

  return (
    <Card className="flex flex-col p-0 overflow-hidden">
      {imageUrl ? (
        <img src={imageUrl} alt={imageAlt} className="h-36 w-full object-cover" />
      ) : (
        <div className="flex h-36 w-full items-center justify-center bg-gradient-to-br from-brand-700 to-brand-900">
          <BookOpenCheck className="h-10 w-10 text-white/80" aria-hidden="true" />
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">
              {category}
            </p>
          ) : null}
          {isPublished === false ? <Badge tone="warning">Draft</Badge> : null}
          {isPublished === true ? <Badge tone="success">Published</Badge> : null}
          {isTemporaryContent ? <Badge tone="brand">Temporary content</Badge> : null}
        </div>

        <h2 className="mt-2 text-xl font-bold text-slate-950 dark:text-white">{title}</h2>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-300">
          {description || 'Course materials and lessons are available inside.'}
        </p>

        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-400">
          {moduleCount} module{moduleCount === 1 ? '' : 's'} - {lessonCount} lesson
          {lessonCount === 1 ? '' : 's'}
        </p>

        {typeof progressPercent === 'number' ? (
          <div className="mt-4">
            <Progress percent={progressPercent} label="Progress" />
          </div>
        ) : null}

        <CardFooter className="mt-auto flex flex-wrap gap-2">
          <Link
            to={actionHref}
            className="inline-flex items-center gap-2 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
          >
            <ActionIcon className="h-4 w-4" aria-hidden="true" />
            {actionLabel}
          </Link>
          {forumHref ? (
            <Link
              to={forumHref}
              className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
            >
              <MessageCircle className="h-4 w-4" aria-hidden="true" />
              Forum
            </Link>
          ) : null}
        </CardFooter>
      </div>
    </Card>
  );
}

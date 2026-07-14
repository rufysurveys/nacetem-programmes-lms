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
    <Card className="group flex flex-col overflow-hidden !p-0">
      {imageUrl ? (
        <img src={imageUrl} alt={imageAlt} className="h-36 w-full object-cover" />
      ) : (
        <div className="flex h-36 w-full items-center justify-center bg-slate-100 dark:bg-[#161F30]">
          <BookOpenCheck className="h-10 w-10 text-slate-400 dark:text-white/75" aria-hidden="true" />
        </div>
      )}

      <div className="flex flex-1 flex-col p-6">
        <div className="flex flex-wrap items-center gap-2">
          {category ? (
            <p className="text-xs font-semibold uppercase tracking-wide text-emerald-700 dark:text-[#10B981]">
              {category}
            </p>
          ) : null}
          {isPublished === false ? <Badge tone="warning">Draft</Badge> : null}
          {isPublished === true ? <Badge tone="success">Published</Badge> : null}
          {isTemporaryContent ? <Badge tone="danger">Temporary content</Badge> : null}
        </div>

        <h2 className="mt-2 text-xl font-bold text-slate-950 dark:text-white">{title}</h2>
        <p className="mt-2 line-clamp-3 text-sm leading-6 text-slate-600 dark:text-slate-400">
          {description || 'Course materials and lessons are available inside.'}
        </p>

        <p className="mt-3 text-xs font-medium text-slate-500 dark:text-slate-500">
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
            className="inline-flex items-center gap-2 rounded-full bg-emerald-700 px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:-translate-y-0.5 hover:bg-emerald-600 dark:bg-[#10B981] dark:text-[#0B0F19] dark:shadow-[0_16px_42px_rgba(16,185,129,0.18)] dark:hover:bg-[#00E676]"
          >
            <ActionIcon className="h-4 w-4" aria-hidden="true" />
            {actionLabel}
          </Link>
          {forumHref ? (
            <Link
              to={forumHref}
              className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2 text-sm font-semibold text-slate-700 opacity-100 ring-1 ring-slate-200/80 transition hover:bg-emerald-50 hover:text-emerald-700 hover:ring-emerald-600/30 sm:opacity-0 sm:group-hover:opacity-100 sm:focus-visible:opacity-100 dark:bg-white/[0.04] dark:text-slate-200 dark:ring-white/[0.06] dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981] dark:hover:ring-[#10B981]/30"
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

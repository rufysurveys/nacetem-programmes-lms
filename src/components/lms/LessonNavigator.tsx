import { CheckCircle2, Circle } from 'lucide-react';
import { useState } from 'react';
import type { LmsModuleWithLessons } from '../../types/lms';

type LessonNavigatorProps = {
  modules: LmsModuleWithLessons[];
  activeLessonId: string | null;
  completedLessonIds: Set<string>;
  onSelect: (lessonId: string) => void;
};

function activeModuleId(modules: LmsModuleWithLessons[], activeLessonId: string | null) {
  return modules.find((module) => module.lessons.some((lesson) => lesson.id === activeLessonId))?.id ?? null;
}

export function LessonNavigator({
  modules,
  activeLessonId,
  completedLessonIds,
  onSelect,
}: LessonNavigatorProps) {
  // Explicit, React-owned open state per module rather than the <details>
  // element's own uncontrolled state, so a parent rerender (e.g. after
  // marking a lesson complete) never silently re-expands or collapses a
  // module the user has already toggled. Starts with only the module
  // containing the active lesson open.
  const [openModuleIds, setOpenModuleIds] = useState<Set<string>>(() => {
    const initial = activeModuleId(modules, activeLessonId);
    return initial ? new Set([initial]) : new Set();
  });

  function toggleModule(moduleId: string) {
    setOpenModuleIds((current) => {
      const next = new Set(current);

      if (next.has(moduleId)) {
        next.delete(moduleId);
      } else {
        next.add(moduleId);
      }

      return next;
    });
  }

  return (
    <nav
      aria-label="Course modules and lessons"
      className="space-y-3 rounded-xl border border-slate-200/70 bg-white p-3 shadow-[0_4px_6px_-1px_rgba(0,0,0,0.05),0_2px_4px_-1px_rgba(0,0,0,0.03)] dark:border-white/[0.05] dark:bg-[#161F30]/90 dark:shadow-[0_24px_70px_rgba(0,0,0,0.24)] lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
    >
      {modules.map((module) => (
        <details
          key={module.id}
          open={openModuleIds.has(module.id)}
          onToggle={(event) => {
            const isOpen = event.currentTarget.open;

            if (isOpen !== openModuleIds.has(module.id)) {
              toggleModule(module.id);
            }
          }}
          className="group"
        >
          <summary className="cursor-pointer list-none rounded-md px-3 py-2 text-sm font-bold text-slate-950 transition hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-50 dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981] [&::-webkit-details-marker]:hidden">
            {module.title}
          </summary>
          <ul className="mt-1 space-y-1 pl-1">
            {module.lessons.map((lesson) => {
              const isActive = lesson.id === activeLessonId;
              const isComplete = completedLessonIds.has(lesson.id);

              return (
                <li key={lesson.id}>
                  <button
                    type="button"
                    onClick={() => onSelect(lesson.id)}
                    aria-current={isActive ? 'true' : undefined}
                    className={[
                      'flex w-full items-center gap-2 rounded px-3 py-2 text-left text-sm transition',
                      isActive
                        ? 'bg-emerald-50 font-semibold text-emerald-700 ring-1 ring-emerald-200/80 dark:bg-[#10B981]/10 dark:text-[#10B981] dark:ring-[#10B981]/20'
                        : 'text-slate-600 hover:bg-emerald-50 hover:text-emerald-700 dark:text-slate-300 dark:hover:bg-[#10B981]/10 dark:hover:text-[#10B981]',
                    ].join(' ')}
                  >
                    {isComplete ? (
                      <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-700 dark:text-[#10B981]" aria-hidden="true" />
                    ) : (
                      <Circle className="h-4 w-4 shrink-0 text-slate-300 dark:text-slate-500" aria-hidden="true" />
                    )}
                    <span className="truncate">{lesson.title}</span>
                  </button>
                </li>
              );
            })}
          </ul>
        </details>
      ))}
    </nav>
  );
}

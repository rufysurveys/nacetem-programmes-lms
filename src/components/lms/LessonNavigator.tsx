import { BookOpen, CheckCircle2, ChevronDown, Circle, PlayCircle } from 'lucide-react';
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
      className="rounded-2xl border border-white/[0.08] bg-[#0b0f19] p-4 text-slate-200 shadow-[0_24px_70px_rgba(0,0,0,0.32)] lg:sticky lg:top-24 lg:max-h-[calc(100vh-7rem)] lg:overflow-y-auto"
    >
      <div className="mb-4 flex items-center gap-3 px-1">
        <span className="grid h-10 w-10 place-items-center rounded-xl border border-[#2dd4bf]/20 bg-[#2dd4bf]/10 text-[#5eead4]">
          <BookOpen className="h-5 w-5" aria-hidden="true" />
        </span>
        <div>
          <p className="text-xs font-bold uppercase tracking-[0.16em] text-[#5eead4]">
            Course content
          </p>
          <h2 className="mt-0.5 text-base font-bold text-white">Curriculum</h2>
        </div>
      </div>

      <div className="space-y-2.5">
        {modules.map((module, moduleIndex) => {
          const isOpen = openModuleIds.has(module.id);
          const containsActiveLesson = module.lessons.some(
            (lesson) => lesson.id === activeLessonId,
          );
          const panelId = `module-lessons-${module.id}`;

          return (
            <section
              key={module.id}
              className={[
                'overflow-hidden rounded-xl border transition-all duration-300',
                isOpen || containsActiveLesson
                  ? 'border-[#2dd4bf]/30 bg-[#2dd4bf]/[0.055] shadow-[inset_0_1px_0_rgba(94,234,212,0.14),0_0_24px_rgba(45,212,191,0.08)]'
                  : 'border-white/[0.07] bg-white/[0.035] hover:border-white/[0.13] hover:bg-white/[0.055]',
              ].join(' ')}
            >
              <button
                type="button"
                onClick={() => toggleModule(module.id)}
                aria-expanded={isOpen}
                aria-controls={panelId}
                className="no-hover-lift flex w-full items-center gap-3 px-4 py-3.5 text-left focus:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#2dd4bf]"
              >
                <span
                  className={[
                    'grid h-8 w-8 shrink-0 place-items-center rounded-lg border text-xs font-extrabold transition-colors',
                    isOpen || containsActiveLesson
                      ? 'border-[#2dd4bf]/30 bg-[#2dd4bf]/15 text-[#5eead4]'
                      : 'border-white/10 bg-white/[0.04] text-slate-400',
                  ].join(' ')}
                >
                  {String(moduleIndex + 1).padStart(2, '0')}
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-slate-500">
                    Module {moduleIndex + 1}
                  </span>
                  <span className="mt-0.5 block truncate text-sm font-bold text-slate-100">
                    {module.title}
                  </span>
                </span>
                <span className="text-xs font-medium text-slate-500">
                  {module.lessons.length}
                </span>
                <ChevronDown
                  className={[
                    'h-4 w-4 shrink-0 text-slate-400 transition-transform duration-300',
                    isOpen ? 'rotate-180 text-[#5eead4]' : '',
                  ].join(' ')}
                  aria-hidden="true"
                />
              </button>

              <div
                id={panelId}
                className={[
                  'grid transition-[grid-template-rows] duration-300 ease-out',
                  isOpen ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]',
                ].join(' ')}
              >
                <div className="overflow-hidden">
                  <div className="relative mx-4 border-t border-white/[0.06] pb-3 pl-5 pt-3">
                    <span
                      className={[
                        'absolute bottom-4 left-[5px] top-3 w-px origin-top bg-gradient-to-b from-[#5eead4] via-[#2dd4bf] to-[#2dd4bf]/10 shadow-[0_0_10px_rgba(45,212,191,0.75)]',
                        isOpen ? 'animate-[curriculum-track-reveal_500ms_ease-out_both]' : '',
                      ].join(' ')}
                      aria-hidden="true"
                    />
                    <ul className="space-y-1">
                      {module.lessons.map((lesson, lessonIndex) => {
                        const isActive = lesson.id === activeLessonId;
                        const isComplete = completedLessonIds.has(lesson.id);

                        return (
                          <li key={lesson.id} className="relative">
                            <span
                              className={[
                                'absolute -left-[18px] top-1/2 z-10 h-2.5 w-2.5 -translate-y-1/2 rounded-full border-2 border-[#0b0f19] transition-all',
                                isActive
                                  ? 'scale-125 bg-[#5eead4] shadow-[0_0_12px_rgba(94,234,212,0.95)]'
                                  : isComplete
                                    ? 'bg-[#2dd4bf]'
                                    : 'bg-slate-600',
                              ].join(' ')}
                              aria-hidden="true"
                            />
                            <button
                              type="button"
                              onClick={() => onSelect(lesson.id)}
                              aria-current={isActive ? 'true' : undefined}
                              className={[
                                'no-hover-lift flex w-full items-center gap-2.5 rounded-lg px-3 py-2.5 text-left text-sm transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#2dd4bf]',
                                isActive
                                  ? 'bg-[#2dd4bf]/12 font-semibold text-[#99f6e4] shadow-[inset_3px_0_0_#2dd4bf]'
                                  : 'text-slate-400 hover:bg-white/[0.055] hover:text-slate-100',
                              ].join(' ')}
                            >
                              {isComplete ? (
                                <CheckCircle2
                                  className="h-4 w-4 shrink-0 text-[#5eead4]"
                                  aria-hidden="true"
                                />
                              ) : isActive ? (
                                <PlayCircle
                                  className="h-4 w-4 shrink-0 text-[#5eead4]"
                                  aria-hidden="true"
                                />
                              ) : (
                                <Circle
                                  className="h-4 w-4 shrink-0 text-slate-600"
                                  aria-hidden="true"
                                />
                              )}
                              <span className="min-w-0 flex-1 truncate">{lesson.title}</span>
                              <span className="text-[10px] font-semibold tabular-nums text-slate-600">
                                {String(lessonIndex + 1).padStart(2, '0')}
                              </span>
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                </div>
              </div>
            </section>
          );
        })}
      </div>
    </nav>
  );
}

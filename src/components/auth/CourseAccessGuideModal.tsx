import { BookOpenCheck, X } from 'lucide-react';
import { useEffect, useRef } from 'react';

type CourseAccessGuideModalProps = {
  isOpen: boolean;
  onClose: () => void;
};

export function CourseAccessGuideModal({ isOpen, onClose }: CourseAccessGuideModalProps) {
  const closeButtonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape') onClose();
    };

    closeButtonRef.current?.focus();
    document.addEventListener('keydown', handleKeyDown);
    document.body.style.overflow = 'hidden';

    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [isOpen, onClose]);

  return (
    <div
      className={`fixed inset-0 z-50 flex items-center justify-center p-4 transition-all duration-200 ${
        isOpen ? 'visible bg-slate-950/65 opacity-100 backdrop-blur-sm' : 'invisible bg-slate-950/0 opacity-0'
      }`}
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) onClose();
      }}
      aria-hidden={!isOpen}
    >
      <section
        role="dialog"
        aria-modal="true"
        aria-labelledby="course-access-guide-title"
        className={`relative w-full max-w-lg rounded-2xl border border-slate-200 bg-white p-6 text-left shadow-2xl transition-all duration-200 dark:border-slate-700 dark:bg-slate-900 ${
          isOpen ? 'translate-y-0 scale-100 opacity-100' : 'translate-y-3 scale-95 opacity-0'
        }`}
      >
        <button
          ref={closeButtonRef}
          type="button"
          onClick={onClose}
          className="no-hover-lift absolute right-4 top-4 inline-flex h-9 w-9 items-center justify-center rounded-full text-slate-500 transition-all duration-200 hover:bg-slate-100 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-brand-500 focus:ring-offset-2 dark:text-slate-400 dark:hover:bg-slate-800 dark:hover:text-white dark:focus:ring-offset-slate-900"
          aria-label="Close course access guide"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </button>

        <div className="pr-10">
          <p className="text-xs font-bold uppercase tracking-[0.18em] text-brand-700 dark:text-emerald-300">
            Quick guide
          </p>
          <h2 id="course-access-guide-title" className="mt-2 text-2xl font-bold text-slate-950 dark:text-white">
            How to access your courses
          </h2>
        </div>

        <div className="mt-5 flex min-h-44 items-center justify-center rounded-xl border border-dashed border-slate-300 bg-slate-50 text-center dark:border-slate-700 dark:bg-slate-950/70">
          <div className="px-6">
            <BookOpenCheck className="mx-auto h-10 w-10 text-brand-600 dark:text-emerald-300" aria-hidden="true" />
            <p className="mt-3 text-sm font-medium text-slate-500 dark:text-slate-400">
              My Courses dashboard preview
            </p>
          </div>
        </div>

        <p className="mt-5 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Once your enrollment is confirmed, log in with your student account and open <strong className="font-semibold text-slate-900 dark:text-white">My Courses</strong>. You will find all your available modules and lessons there.
        </p>

        <button
          type="button"
          onClick={onClose}
          className="mt-6 w-full rounded-lg bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition-all duration-200 hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 dark:focus:ring-brand-500/20"
        >
          Got it
        </button>
      </section>
    </div>
  );
}

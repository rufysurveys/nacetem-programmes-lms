import type { ChangeEvent, FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { Badge } from '../../components/ui/Badge';
import { LoadingState } from '../../components/ui/LoadingState';
import { usePublishedProgrammes } from '../../hooks/useProgrammes';
import {
  createLmsCourse,
  createLmsLesson,
  createLmsModule,
  createLmsQuiz,
  createLmsQuizQuestion,
  getAdminLmsCourses,
  updateLmsCourse,
} from '../../services/lms.service';
import type { LmsAdminCourse } from '../../types/lms';

type CourseForm = {
  programme_id: string;
  title: string;
  description: string;
  sort_order: number;
  is_published: boolean;
};

type ModuleForm = {
  course_id: string;
  title: string;
  description: string;
  sort_order: number;
};

type LessonForm = {
  module_id: string;
  title: string;
  content: string;
  video_url: string;
  sort_order: number;
  manual_file: File | null;
};

type QuizForm = {
  course_id: string;
  title: string;
  pass_mark: number;
  is_published: boolean;
};

type QuestionForm = {
  quiz_id: string;
  question: string;
  options: string;
  correct_option_index: number;
  points: number;
  sort_order: number;
};

const emptyCourseForm: CourseForm = {
  programme_id: '',
  title: '',
  description: '',
  sort_order: 0,
  is_published: false,
};

const emptyModuleForm: ModuleForm = {
  course_id: '',
  title: '',
  description: '',
  sort_order: 0,
};

const emptyLessonForm: LessonForm = {
  module_id: '',
  title: '',
  content: '',
  video_url: '',
  sort_order: 0,
  manual_file: null,
};

const emptyQuizForm: QuizForm = {
  course_id: '',
  title: '',
  pass_mark: 70,
  is_published: false,
};

const emptyQuestionForm: QuestionForm = {
  quiz_id: '',
  question: '',
  options: '',
  correct_option_index: 0,
  points: 1,
  sort_order: 0,
};

export function LmsAdminPage() {
  const { data: programmes } = usePublishedProgrammes();
  const [courses, setCourses] = useState<LmsAdminCourse[]>([]);
  const [courseForm, setCourseForm] = useState<CourseForm>(emptyCourseForm);
  const [moduleForm, setModuleForm] = useState<ModuleForm>(emptyModuleForm);
  const [lessonForm, setLessonForm] = useState<LessonForm>(emptyLessonForm);
  const [quizForm, setQuizForm] = useState<QuizForm>(emptyQuizForm);
  const [questionForm, setQuestionForm] = useState<QuestionForm>(emptyQuestionForm);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  const selectedCourse = useMemo(
    () => courses.find((course) => course.id === moduleForm.course_id) ?? null,
    [courses, moduleForm.course_id],
  );

  const lessonModule = useMemo(
    () =>
      courses
        .flatMap((course) =>
          course.modules.map((module) => ({
            ...module,
            programme_id: course.programme_id,
            course_id: course.id,
          })),
        )
        .find((module) => module.id === lessonForm.module_id) ?? null,
    [courses, lessonForm.module_id],
  );

  async function loadCourses() {
    setLoading(true);
    setError(null);

    try {
      const result = await getAdminLmsCourses();
      setCourses(result);
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : 'Unable to load LMS courses.');
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    loadCourses();
  }, []);

  async function handleCreateCourse(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await createLmsCourse(courseForm);
      setCourseForm(emptyCourseForm);
      await loadCourses();
      setMessage('Course saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save course.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateModule(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await createLmsModule(moduleForm);
      setModuleForm(emptyModuleForm);
      await loadCourses();
      setMessage('Module saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save module.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateLesson(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      if (!lessonModule) {
        throw new Error('Select a module before adding a lesson.');
      }

      await createLmsLesson({
        ...lessonForm,
        programme_id: lessonModule.programme_id,
        course_id: lessonModule.course_id,
      });
      setLessonForm(emptyLessonForm);
      await loadCourses();
      setMessage('Lesson saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save lesson.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateQuiz(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await createLmsQuiz(quizForm);
      setQuizForm(emptyQuizForm);
      await loadCourses();
      setMessage('Quiz saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save quiz.');
    } finally {
      setSaving(false);
    }
  }

  async function handleCreateQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      const options = questionForm.options
        .split('\n')
        .map((option) => option.trim())
        .filter(Boolean);

      if (options.length < 2) {
        throw new Error('Add at least two answer options.');
      }

      if (questionForm.correct_option_index >= options.length) {
        throw new Error('Correct option number is outside the available options.');
      }

      await createLmsQuizQuestion({ ...questionForm, options });
      setQuestionForm(emptyQuestionForm);
      await loadCourses();
      setMessage('Quiz question saved.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to save question.');
    } finally {
      setSaving(false);
    }
  }

  async function togglePublished(course: LmsAdminCourse) {
    setSaving(true);
    setError(null);
    setMessage(null);

    try {
      await updateLmsCourse(course.id, { is_published: !course.is_published });
      await loadCourses();
      setMessage('Course publishing updated.');
    } catch (saveError) {
      setError(saveError instanceof Error ? saveError.message : 'Unable to update course.');
    } finally {
      setSaving(false);
    }
  }

  function updateLessonFile(event: ChangeEvent<HTMLInputElement>) {
    setLessonForm((current) => ({ ...current, manual_file: event.target.files?.[0] ?? null }));
  }

  if (loading) {
    return <LoadingState title="Loading LMS admin" description="Fetching courses and modules." />;
  }

  return (
    <PageShell
      eyebrow="LMS Admin"
      title="Manage courses, modules, and lessons"
      description="Create programme courses, organize modules, upload lesson manuals, and add video links."
      backLink={{ label: 'Back to Admin Dashboard', to: '/admin' }}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}
        <div className="grid gap-6 xl:grid-cols-3">
          <form
            onSubmit={handleCreateCourse}
            className="rounded border border-slate-200 bg-white p-5 shadow-soft"
          >
            <h2 className="text-lg font-bold text-slate-950">Course</h2>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Programme</span>
              <select
                value={courseForm.programme_id}
                onChange={(event) =>
                  setCourseForm((current) => ({ ...current, programme_id: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select programme</option>
                {programmes.map((programme) => (
                  <option key={programme.id} value={programme.id}>
                    {programme.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Title</span>
              <input
                value={courseForm.title}
                onChange={(event) =>
                  setCourseForm((current) => ({ ...current, title: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Description</span>
              <textarea
                value={courseForm.description}
                onChange={(event) =>
                  setCourseForm((current) => ({ ...current, description: event.target.value }))
                }
                rows={4}
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Sort order</span>
                <input
                  type="number"
                  value={courseForm.sort_order}
                  onChange={(event) =>
                    setCourseForm((current) => ({
                      ...current,
                      sort_order: Number(event.target.value),
                    }))
                  }
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
                />
              </label>
              <label className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={courseForm.is_published}
                  onChange={(event) =>
                    setCourseForm((current) => ({
                      ...current,
                      is_published: event.target.checked,
                    }))
                  }
                />
                Published
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="mt-5 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Save Course
            </button>
          </form>

          <form
            onSubmit={handleCreateModule}
            className="rounded border border-slate-200 bg-white p-5 shadow-soft"
          >
            <h2 className="text-lg font-bold text-slate-950">Module</h2>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Course</span>
              <select
                value={moduleForm.course_id}
                onChange={(event) =>
                  setModuleForm((current) => ({ ...current, course_id: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Title</span>
              <input
                value={moduleForm.title}
                onChange={(event) =>
                  setModuleForm((current) => ({ ...current, title: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Description</span>
              <textarea
                value={moduleForm.description}
                onChange={(event) =>
                  setModuleForm((current) => ({ ...current, description: event.target.value }))
                }
                rows={4}
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Sort order</span>
              <input
                type="number"
                value={moduleForm.sort_order}
                onChange={(event) =>
                  setModuleForm((current) => ({
                    ...current,
                    sort_order: Number(event.target.value),
                  }))
                }
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="mt-5 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Save Module
            </button>
          </form>

          <form
            onSubmit={handleCreateLesson}
            className="rounded border border-slate-200 bg-white p-5 shadow-soft"
          >
            <h2 className="text-lg font-bold text-slate-950">Lesson</h2>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Module</span>
              <select
                value={lessonForm.module_id}
                onChange={(event) =>
                  setLessonForm((current) => ({ ...current, module_id: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select module</option>
                {(selectedCourse ? [selectedCourse] : courses).map((course) =>
                  course.modules.map((module) => (
                    <option key={module.id} value={module.id}>
                      {course.title} - {module.title}
                    </option>
                  )),
                )}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Title</span>
              <input
                value={lessonForm.title}
                onChange={(event) =>
                  setLessonForm((current) => ({ ...current, title: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Lesson content</span>
              <textarea
                value={lessonForm.content}
                onChange={(event) =>
                  setLessonForm((current) => ({ ...current, content: event.target.value }))
                }
                rows={4}
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Video link</span>
              <input
                type="url"
                value={lessonForm.video_url}
                onChange={(event) =>
                  setLessonForm((current) => ({ ...current, video_url: event.target.value }))
                }
                placeholder="YouTube, Vimeo, or embeddable video URL"
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Manual upload</span>
              <input
                type="file"
                onChange={updateLessonFile}
                className="mt-2 block w-full text-sm text-slate-600 file:mr-4 file:rounded file:border-0 file:bg-brand-50 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-brand-700"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Sort order</span>
              <input
                type="number"
                value={lessonForm.sort_order}
                onChange={(event) =>
                  setLessonForm((current) => ({
                    ...current,
                    sort_order: Number(event.target.value),
                  }))
                }
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <button
              type="submit"
              disabled={saving}
              className="mt-5 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Save Lesson
            </button>
          </form>
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <form
            onSubmit={handleCreateQuiz}
            className="rounded border border-slate-200 bg-white p-5 shadow-soft"
          >
            <h2 className="text-lg font-bold text-slate-950">Quiz</h2>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Course</span>
              <select
                value={quizForm.course_id}
                onChange={(event) =>
                  setQuizForm((current) => ({ ...current, course_id: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select course</option>
                {courses.map((course) => (
                  <option key={course.id} value={course.id}>
                    {course.title}
                  </option>
                ))}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Quiz title</span>
              <input
                value={quizForm.title}
                onChange={(event) =>
                  setQuizForm((current) => ({ ...current, title: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Pass mark (%)</span>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={quizForm.pass_mark}
                  onChange={(event) =>
                    setQuizForm((current) => ({
                      ...current,
                      pass_mark: Number(event.target.value),
                    }))
                  }
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
                />
              </label>
              <label className="mt-8 inline-flex items-center gap-2 text-sm font-semibold text-slate-700">
                <input
                  type="checkbox"
                  checked={quizForm.is_published}
                  onChange={(event) =>
                    setQuizForm((current) => ({
                      ...current,
                      is_published: event.target.checked,
                    }))
                  }
                />
                Published
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="mt-5 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Save Quiz
            </button>
          </form>

          <form
            onSubmit={handleCreateQuestion}
            className="rounded border border-slate-200 bg-white p-5 shadow-soft"
          >
            <h2 className="text-lg font-bold text-slate-950">Quiz Question</h2>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Quiz</span>
              <select
                value={questionForm.quiz_id}
                onChange={(event) =>
                  setQuestionForm((current) => ({ ...current, quiz_id: event.target.value }))
                }
                required
                className="mt-2 w-full rounded border border-slate-300 px-3 py-2 text-sm"
              >
                <option value="">Select quiz</option>
                {courses.flatMap((course) =>
                  course.quizzes.map((quiz) => (
                    <option key={quiz.id} value={quiz.id}>
                      {course.title} - {quiz.title}
                    </option>
                  )),
                )}
              </select>
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Question</span>
              <textarea
                value={questionForm.question}
                onChange={(event) =>
                  setQuestionForm((current) => ({ ...current, question: event.target.value }))
                }
                required
                rows={3}
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <label className="mt-4 block">
              <span className="text-sm font-semibold text-slate-700">Options</span>
              <textarea
                value={questionForm.options}
                onChange={(event) =>
                  setQuestionForm((current) => ({ ...current, options: event.target.value }))
                }
                required
                rows={5}
                placeholder="Enter one option per line"
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
              />
            </label>
            <div className="mt-4 grid gap-4 sm:grid-cols-3">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Correct option #</span>
                <input
                  type="number"
                  min="1"
                  value={questionForm.correct_option_index + 1}
                  onChange={(event) =>
                    setQuestionForm((current) => ({
                      ...current,
                      correct_option_index: Math.max(0, Number(event.target.value) - 1),
                    }))
                  }
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Points</span>
                <input
                  type="number"
                  min="1"
                  value={questionForm.points}
                  onChange={(event) =>
                    setQuestionForm((current) => ({
                      ...current,
                      points: Number(event.target.value),
                    }))
                  }
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Sort order</span>
                <input
                  type="number"
                  value={questionForm.sort_order}
                  onChange={(event) =>
                    setQuestionForm((current) => ({
                      ...current,
                      sort_order: Number(event.target.value),
                    }))
                  }
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm"
                />
              </label>
            </div>
            <button
              type="submit"
              disabled={saving}
              className="mt-5 rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60"
            >
              Save Question
            </button>
          </form>
        </div>

        <section className="rounded border border-slate-200 bg-white p-5 shadow-soft">
          <h2 className="text-xl font-bold text-slate-950">Course Library</h2>
          <div className="mt-5 grid gap-4">
            {courses.length === 0 ? (
              <Alert>No courses created yet.</Alert>
            ) : (
              courses.map((course) => (
                <article key={course.id} className="rounded border border-slate-200 p-4">
                  <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">
                          {course.programme?.title ?? 'Programme'}
                        </p>
                        {course.content_status === 'temporary' ? (
                          <Badge tone="brand">Temporary content</Badge>
                        ) : null}
                      </div>
                      <h3 className="mt-1 text-lg font-bold text-slate-950">{course.title}</h3>
                      <p className="mt-2 text-sm leading-6 text-slate-600">{course.description}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => togglePublished(course)}
                      className="rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                    >
                      {course.is_published ? 'Unpublish' : 'Publish'}
                    </button>
                  </div>
                  <div className="mt-4 grid gap-3">
                    {course.modules.map((module) => (
                      <div key={module.id} className="rounded bg-slate-50 p-4">
                        <p className="font-semibold text-slate-900">{module.title}</p>
                        <p className="mt-1 text-sm text-slate-600">
                          {module.lessons.length} lesson(s)
                        </p>
                      </div>
                    ))}
                    {course.quizzes.map((quiz) => (
                      <div key={quiz.id} className="rounded bg-brand-50 p-4">
                        <p className="font-semibold text-brand-900">{quiz.title}</p>
                        <p className="mt-1 text-sm text-brand-900/70">
                          Pass mark {quiz.pass_mark}% - {quiz.questions.length} question(s)
                        </p>
                      </div>
                    ))}
                  </div>
                </article>
              ))
            )}
          </div>
        </section>
      </div>
    </PageShell>
  );
}

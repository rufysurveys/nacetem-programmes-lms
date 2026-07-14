import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useLmsAccess } from '../../hooks/useLmsAccess';
import { getStudentQuiz, submitQuizAttempt } from '../../services/lms.service';
import type {
  LmsCertificate,
  LmsCourseWithModules,
  LmsQuiz,
  LmsQuizAttempt,
  LmsQuizQuestion,
} from '../../types/lms';

type QuizContext = {
  course: LmsCourseWithModules;
  quiz: LmsQuiz & { questions: LmsQuizQuestion[] };
  canTakeQuiz: boolean;
  totalLessons: number;
  completedLessons: number;
  attempts: LmsQuizAttempt[];
  certificate: LmsCertificate | null;
};

export function LmsQuizPage() {
  const { courseId, quizId } = useParams();
  const { isPaymentExempt } = useLmsAccess();
  const [context, setContext] = useState<QuizContext | null>(null);
  const [answers, setAnswers] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    if (!courseId || !quizId) {
      setLoading(false);
      setError('Quiz route is missing course or quiz ID.');
      return;
    }

    const currentCourseId = courseId;
    const currentQuizId = quizId;
    let mounted = true;

    async function loadQuiz() {
      setLoading(true);
      setError(null);

      try {
        const result = await getStudentQuiz(currentCourseId, currentQuizId);

        if (!mounted) {
          return;
        }

        setContext(result);
      } catch (loadError) {
        if (mounted) {
          setError(loadError instanceof Error ? loadError.message : 'Unable to load quiz.');
        }
      } finally {
        if (mounted) {
          setLoading(false);
        }
      }
    }

    loadQuiz();

    return () => {
      mounted = false;
    };
  }, [courseId, quizId]);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();

    if (!context) {
      return;
    }

    if (context.quiz.questions.some((question) => answers[question.id] === undefined)) {
      setError('Answer every question before submitting.');
      return;
    }

    setSubmitting(true);
    setError(null);
    setMessage(null);

    try {
      const result = await submitQuizAttempt(context.quiz.id, answers);
      setContext((current) =>
        current
          ? {
              ...current,
              attempts: [result.attempt, ...current.attempts],
              certificate: result.certificate ?? current.certificate,
            }
          : current,
      );
      setMessage(
        result.attempt.passed
          ? `Passed with ${result.attempt.score}%. Certificate generated.`
          : `Attempt submitted. Score: ${result.attempt.score}%. Pass mark: ${context.quiz.pass_mark}%.`,
      );
    } catch (submitError) {
      setError(submitError instanceof Error ? submitError.message : 'Unable to submit quiz.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingState title="Loading quiz" description="Preparing quiz questions." />;
  }

  if (!context) {
    return (
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        {error ? <Alert tone="error">{error}</Alert> : null}
        <Alert>This quiz is not available.</Alert>
        <Link
          to="/lms"
          className="mt-5 inline-flex rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white"
        >
          Back to LMS
        </Link>
      </section>
    );
  }

  return (
    <PageShell
      eyebrow="Quiz"
      title={context.quiz.title}
      description={`${context.course.title} - Pass mark ${context.quiz.pass_mark}%.`}
      backLink={{ label: 'Back to Course', to: `/lms/courses/${courseId}` }}
    >
      <div className="space-y-6">
        {error ? <Alert tone="error">{error}</Alert> : null}
        {message ? <Alert tone="success">{message}</Alert> : null}

        {isPaymentExempt ? (
          <Alert>
            Staff preview - you can review every question below. Submitting an attempt and
            earning a certificate are for enrolled learners only.
          </Alert>
        ) : !context.canTakeQuiz ? (
          <Alert tone="error">
            Complete all lessons before taking this quiz. You have completed{' '}
            {context.completedLessons} of {context.totalLessons} lessons.
          </Alert>
        ) : null}

        {context.certificate ? (
          <Alert tone="success">
            Certificate issued. Verification code: {context.certificate.verification_code}.{' '}
            <Link to="/lms/certificates" className="font-semibold underline">
              View certificate
            </Link>
          </Alert>
        ) : null}

        <form onSubmit={handleSubmit} className="space-y-5">
          {context.quiz.questions.map((question, index) => (
            <section key={question.id} className="rounded border border-slate-200 bg-white p-5 shadow-soft">
              <h2 className="text-lg font-bold text-slate-950">
                {index + 1}. {question.question}
              </h2>
              <div className="mt-4 grid gap-3">
                {question.options.map((option, optionIndex) => (
                  <label
                    key={option}
                    className="flex items-center gap-3 rounded border border-slate-200 p-3 text-sm font-medium text-slate-700"
                  >
                    <input
                      type="radio"
                      name={question.id}
                      checked={answers[question.id] === optionIndex}
                      onChange={() =>
                        setAnswers((current) => ({ ...current, [question.id]: optionIndex }))
                      }
                      disabled={isPaymentExempt || !context.canTakeQuiz || submitting}
                    />
                    {option}
                  </label>
                ))}
              </div>
            </section>
          ))}

          <div className="flex flex-wrap gap-3">
            {!isPaymentExempt ? (
              <button
                type="submit"
                disabled={!context.canTakeQuiz || submitting}
                className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Submitting...' : 'Submit Quiz'}
              </button>
            ) : null}
            <Link
              to={`/lms/courses/${context.course.id}`}
              className="rounded border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
            >
              Back to Course
            </Link>
          </div>
        </form>

        {context.attempts.length > 0 ? (
          <section className="rounded border border-slate-200 bg-white p-5 shadow-soft">
            <h2 className="text-lg font-bold text-slate-950">Attempts</h2>
            <div className="mt-3 grid gap-3">
              {context.attempts.map((attempt) => (
                <div key={attempt.id} className="rounded bg-slate-50 p-3 text-sm">
                  <p className="font-semibold text-slate-800">
                    Score {attempt.score}% - {attempt.passed ? 'Passed' : 'Not passed'}
                  </p>
                  <p className="mt-1 text-xs text-slate-500">
                    {new Date(attempt.submitted_at).toLocaleString()}
                  </p>
                </div>
              ))}
            </div>
          </section>
        ) : null}
      </div>
    </PageShell>
  );
}

import { Award, Clock3 } from 'lucide-react';
import { Badge } from '../ui/Badge';
import { Progress } from '../ui/Progress';
import type { LmsCourseStudentProgress, LmsCourseStudentQuizStatus } from '../../types/lms';

type CourseStudentProgressTableProps = {
  students: LmsCourseStudentProgress[];
};

function quizBadge(quiz: LmsCourseStudentQuizStatus) {
  if (!quiz.attempted) {
    return <Badge key={quiz.quiz_id}>{quiz.title}: Not attempted</Badge>;
  }

  if (quiz.passed) {
    return (
      <Badge key={quiz.quiz_id} tone="success">
        {quiz.title}: Passed ({quiz.best_score ?? 0}%)
      </Badge>
    );
  }

  return (
    <Badge key={quiz.quiz_id} tone="warning">
      {quiz.title}: Failed ({quiz.best_score ?? 0}%)
    </Badge>
  );
}

function timeAgo(value: string | null) {
  if (!value) return 'No activity yet';

  const elapsedSeconds = Math.max(0, Math.floor((Date.now() - new Date(value).getTime()) / 1000));
  if (elapsedSeconds < 60) return 'Just now';
  const minutes = Math.floor(elapsedSeconds / 60);
  if (minutes < 60) return `${minutes}m ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours}h ago`;
  const days = Math.floor(hours / 24);
  return `${days}d ago`;
}

export function CourseStudentProgressTable({ students }: CourseStudentProgressTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-soft dark:border-white/10 dark:bg-slate-900/60">
      <table className="min-w-[920px] w-full border-collapse text-left">
        <caption className="sr-only">Student progress for this course</caption>
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
          <tr>
            <th scope="col" className="px-5 py-4">Student</th>
            <th scope="col" className="min-w-64 px-5 py-4">Lesson progress</th>
            <th scope="col" className="min-w-72 px-5 py-4">Quiz status</th>
            <th scope="col" className="px-5 py-4">Certificate</th>
            <th scope="col" className="px-5 py-4">Last activity</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-white/10">
          {students.map((student) => {
            const percent = student.total_lessons > 0
              ? (student.completed_lessons / student.total_lessons) * 100
              : 0;

            return (
              <tr key={student.student_id} className="align-top">
                <th scope="row" className="px-5 py-5 font-normal">
                  <p className="font-semibold text-slate-950 dark:text-white">
                    {student.full_name?.trim() || 'Student'}
                  </p>
                  <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{student.email}</p>
                </th>
                <td className="px-5 py-5">
                  <Progress
                    percent={percent}
                    label={`${student.completed_lessons} of ${student.total_lessons} lessons`}
                  />
                </td>
                <td className="px-5 py-5">
                  <div className="flex flex-wrap gap-2">
                    {student.quizzes.length > 0
                      ? student.quizzes.map(quizBadge)
                      : <span className="text-sm text-slate-500 dark:text-slate-400">No published quizzes</span>}
                  </div>
                </td>
                <td className="px-5 py-5">
                  <Badge tone={student.certificate_issued ? 'success' : 'neutral'}>
                    <Award className="h-3.5 w-3.5" aria-hidden="true" />
                    {student.certificate_issued ? 'Issued' : 'Not issued'}
                  </Badge>
                </td>
                <td className="px-5 py-5 text-sm text-slate-600 dark:text-slate-300">
                  <span className="inline-flex items-center gap-2">
                    <Clock3 className="h-4 w-4 text-slate-400" aria-hidden="true" />
                    {timeAgo(student.last_activity_at)}
                  </span>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}

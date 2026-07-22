import { formatCurrency } from '../../lib/utils/format';
import type { OperationalReportRow } from '../../types/reports';

type OperationalReportsTableProps = {
  rows: OperationalReportRow[];
  showAdmissions: boolean;
  showFinance: boolean;
  showLms: boolean;
};

function valueOrDash(value: number | null) {
  return value === null ? '—' : value.toLocaleString('en-NG');
}

export function OperationalReportsTable({
  rows,
  showAdmissions,
  showFinance,
  showLms,
}: OperationalReportsTableProps) {
  return (
    <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-soft dark:border-white/10 dark:bg-slate-900/60">
      <table className="min-w-[1280px] w-full border-collapse text-left text-sm">
        <caption className="sr-only">Operational report totals by programme</caption>
        <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wide text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
          <tr>
            <th scope="col" className="px-4 py-4">Programme</th>
            {showAdmissions ? <th scope="col" className="px-4 py-4">Applications</th> : null}
            {showAdmissions ? <th scope="col" className="px-4 py-4">Under review</th> : null}
            {showAdmissions ? <th scope="col" className="px-4 py-4">Accepted</th> : null}
            {showAdmissions ? <th scope="col" className="px-4 py-4">Rejected</th> : null}
            {showAdmissions ? <th scope="col" className="px-4 py-4">Application fees</th> : null}
            {showFinance ? <th scope="col" className="px-4 py-4">New enrolments</th> : null}
            {showFinance ? <th scope="col" className="px-4 py-4">Active enrolments</th> : null}
            {showFinance ? <th scope="col" className="px-4 py-4">Verified tuition</th> : null}
            {showLms ? <th scope="col" className="px-4 py-4">Published courses</th> : null}
            {showLms ? <th scope="col" className="px-4 py-4">Lesson completions</th> : null}
            {showLms ? <th scope="col" className="px-4 py-4">Certificates</th> : null}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 dark:divide-white/10">
          {rows.map((row) => (
            <tr key={row.programme_id} className="text-slate-700 dark:text-slate-200">
              <th scope="row" className="px-4 py-4 font-semibold text-slate-950 dark:text-white">
                {row.programme_title}
              </th>
              {showAdmissions ? <td className="px-4 py-4">{valueOrDash(row.applications_submitted)}</td> : null}
              {showAdmissions ? <td className="px-4 py-4">{valueOrDash(row.applications_under_review)}</td> : null}
              {showAdmissions ? <td className="px-4 py-4">{valueOrDash(row.applications_accepted)}</td> : null}
              {showAdmissions ? <td className="px-4 py-4">{valueOrDash(row.applications_rejected)}</td> : null}
              {showAdmissions ? (
                <td className="px-4 py-4">
                  {row.application_fees_paid_amount === null
                    ? '—'
                    : `${valueOrDash(row.application_fees_paid_count)} / ${formatCurrency(row.application_fees_paid_amount)}`}
                </td>
              ) : null}
              {showFinance ? <td className="px-4 py-4">{valueOrDash(row.new_enrollments)}</td> : null}
              {showFinance ? <td className="px-4 py-4">{valueOrDash(row.active_enrollments)}</td> : null}
              {showFinance ? (
                <td className="px-4 py-4">
                  {row.tuition_paid_amount === null
                    ? '—'
                    : `${valueOrDash(row.tuition_paid_count)} / ${formatCurrency(row.tuition_paid_amount)}`}
                </td>
              ) : null}
              {showLms ? <td className="px-4 py-4">{valueOrDash(row.published_courses)}</td> : null}
              {showLms ? <td className="px-4 py-4">{valueOrDash(row.lesson_completions)}</td> : null}
              {showLms ? <td className="px-4 py-4">{valueOrDash(row.certificates_issued)}</td> : null}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

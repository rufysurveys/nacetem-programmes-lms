import { Activity, Award, BookOpen, CreditCard, FileDown, FileText, Users } from 'lucide-react';
import type { FormEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { OperationalReportsTable } from '../../components/reports/OperationalReportsTable';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAuth } from '../../hooks/useAuth';
import { isAdmissionsReviewerRole, isAdminRole, isFinanceRole } from '../../lib/auth/roles';
import { buildCsv, downloadCsv } from '../../lib/utils/csv';
import { formatCurrency } from '../../lib/utils/format';
import { getOperationalReports } from '../../services/reports.service';
import type { OperationalReportRow } from '../../types/reports';

function dateInputValue(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function defaultDates() {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 29);
  return { start: dateInputValue(start), end: dateInputValue(end) };
}

function reportInstants(startDate: string, endDate: string) {
  const from = new Date(`${startDate}T00:00:00`);
  const inclusiveEnd = new Date(`${endDate}T00:00:00`);
  if (Number.isNaN(from.getTime()) || Number.isNaN(inclusiveEnd.getTime()) || from > inclusiveEnd) {
    throw new Error('Choose a valid date range.');
  }

  const to = new Date(inclusiveEnd);
  to.setDate(to.getDate() + 1);
  if (to.getTime() - from.getTime() > 366 * 24 * 60 * 60 * 1000) {
    throw new Error('The report date range cannot exceed 366 days.');
  }

  return { from: from.toISOString(), to: to.toISOString() };
}

function sum(rows: OperationalReportRow[], field: keyof OperationalReportRow) {
  return rows.reduce((total, row) => {
    const value = row[field];
    return total + (typeof value === 'number' ? value : 0);
  }, 0);
}

type SummaryCardProps = {
  label: string;
  value: string;
  icon: typeof Activity;
};

function SummaryCard({ label, value, icon: Icon }: SummaryCardProps) {
  return (
    <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-slate-900/60">
      <Icon className="h-5 w-5 text-emerald-700 dark:text-emerald-300" aria-hidden="true" />
      <p className="mt-4 text-2xl font-bold text-slate-950 dark:text-white">{value}</p>
      <p className="mt-1 text-xs font-semibold uppercase tracking-wide text-slate-500 dark:text-slate-400">{label}</p>
    </article>
  );
}

export function ReportsPage() {
  const { profile } = useAuth();
  const defaults = useMemo(defaultDates, []);
  const [startDate, setStartDate] = useState(defaults.start);
  const [endDate, setEndDate] = useState(defaults.end);
  const [programmeId, setProgrammeId] = useState('');
  const [rows, setRows] = useState<OperationalReportRow[]>([]);
  const [programmeOptions, setProgrammeOptions] = useState<Array<{ id: string; title: string }>>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const initialLoadStarted = useRef(false);

  const administrator = isAdminRole(profile?.role);
  const showAdmissions = administrator || isAdmissionsReviewerRole(profile?.role);
  const showFinance = administrator || isFinanceRole(profile?.role);
  const showLms = administrator;

  const load = useCallback(async (selectedProgrammeId = programmeId) => {
    setLoading(true);
    setError(null);
    try {
      const instants = reportInstants(startDate, endDate);
      const result = await getOperationalReports({
        ...instants,
        programmeId: selectedProgrammeId || null,
      });
      setRows(result);
      if (!selectedProgrammeId) {
        setProgrammeOptions(result.map((row) => ({ id: row.programme_id, title: row.programme_title })));
      }
    } catch (loadError) {
      setRows([]);
      setError(loadError instanceof Error ? loadError.message : 'Unable to load operational reports.');
    } finally {
      setLoading(false);
    }
  }, [endDate, programmeId, startDate]);

  useEffect(() => {
    if (initialLoadStarted.current) return;
    initialLoadStarted.current = true;
    load('');
  }, [load]);

  function applyFilters(event: FormEvent) {
    event.preventDefault();
    load();
  }

  function exportRows() {
    const headers = ['Programme ID', 'Programme'];
    const values = rows.map((row) => [row.programme_id, row.programme_title] as Array<string | number | null>);

    if (showAdmissions) {
      headers.push('Applications submitted', 'Under review', 'Accepted', 'Rejected', 'Application fees paid count', 'Application fees paid NGN');
      rows.forEach((row, index) => values[index].push(
        row.applications_submitted,
        row.applications_under_review,
        row.applications_accepted,
        row.applications_rejected,
        row.application_fees_paid_count,
        row.application_fees_paid_amount === null ? null : row.application_fees_paid_amount / 100,
      ));
    }
    if (showFinance) {
      headers.push('New enrolments', 'Active enrolments', 'Tuition paid count', 'Tuition paid NGN');
      rows.forEach((row, index) => values[index].push(
        row.new_enrollments,
        row.active_enrollments,
        row.tuition_paid_count,
        row.tuition_paid_amount === null ? null : row.tuition_paid_amount / 100,
      ));
    }
    if (showLms) {
      headers.push('Published courses', 'Lesson completions', 'Certificates issued');
      rows.forEach((row, index) => values[index].push(
        row.published_courses,
        row.lesson_completions,
        row.certificates_issued,
      ));
    }

    downloadCsv(`operational-reports-${startDate}-to-${endDate}.csv`, buildCsv(headers, values));
  }

  const cards = [
    ...(showAdmissions ? [
      { label: 'Applications submitted', value: sum(rows, 'applications_submitted').toLocaleString('en-NG'), icon: FileText },
      { label: 'Application fees verified', value: formatCurrency(sum(rows, 'application_fees_paid_amount')), icon: CreditCard },
    ] : []),
    ...(showFinance ? [
      { label: 'Active enrolments', value: sum(rows, 'active_enrollments').toLocaleString('en-NG'), icon: Users },
      { label: 'Tuition verified', value: formatCurrency(sum(rows, 'tuition_paid_amount')), icon: CreditCard },
    ] : []),
    ...(showLms ? [
      { label: 'Lesson completions', value: sum(rows, 'lesson_completions').toLocaleString('en-NG'), icon: BookOpen },
      { label: 'Certificates issued', value: sum(rows, 'certificates_issued').toLocaleString('en-NG'), icon: Award },
    ] : []),
  ];

  return (
    <PageShell
      eyebrow="Operations"
      title="Operational reports"
      description="Review aggregate admissions, finance, enrolment, and LMS activity within your authorized work area."
      backLink={{ label: 'Back to your workspace', to: profile?.role === 'admissions_officer' ? '/admin/admissions' : profile?.role === 'finance_officer' ? '/admin/finance' : '/admin' }}
    >
      <div className="space-y-6">
        <form onSubmit={applyFilters} className="grid gap-4 rounded-xl border border-slate-200 bg-white p-5 shadow-soft dark:border-white/10 dark:bg-slate-900/60 sm:grid-cols-2 lg:grid-cols-4">
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Start date
            <input type="date" required value={startDate} onChange={(event) => setStartDate(event.target.value)} className="mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-950" />
          </label>
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            End date
            <input type="date" required value={endDate} onChange={(event) => setEndDate(event.target.value)} className="mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-950" />
          </label>
          <label className="text-sm font-semibold text-slate-700 dark:text-slate-200">
            Programme
            <select value={programmeId} onChange={(event) => setProgrammeId(event.target.value)} className="mt-2 w-full rounded border border-slate-300 bg-white px-3 py-2 dark:border-slate-600 dark:bg-slate-950">
              <option value="">All programmes</option>
              {programmeOptions.map((programme) => <option key={programme.id} value={programme.id}>{programme.title}</option>)}
            </select>
          </label>
          <div className="flex items-end gap-2">
            <button type="submit" disabled={loading} className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">Apply filters</button>
            <button type="button" onClick={exportRows} disabled={loading || rows.length === 0} className="inline-flex items-center gap-2 rounded border border-slate-300 px-4 py-2 text-sm font-semibold text-slate-700 disabled:opacity-60 dark:border-slate-600 dark:text-slate-200">
              <FileDown className="h-4 w-4" aria-hidden="true" /> CSV
            </button>
          </div>
        </form>

        <p className="text-sm leading-6 text-slate-600 dark:text-slate-300">
          Period metrics include the start date and exclude the day after the selected end date. Active enrolments and published courses are current snapshots. Amounts include verified paid records only.
        </p>
        {error ? <Alert tone="error">{error}</Alert> : null}
        {loading ? <LoadingState title="Loading reports" description="Calculating authorized programme aggregates." /> : null}

        {!loading && !error ? (
          <>
            <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {cards.map((card) => <SummaryCard key={card.label} {...card} />)}
            </section>
            {rows.length === 0 ? (
              <Alert>No programmes match the selected filters.</Alert>
            ) : (
              <OperationalReportsTable rows={rows} showAdmissions={showAdmissions} showFinance={showFinance} showLms={showLms} />
            )}
          </>
        ) : null}
      </div>
    </PageShell>
  );
}

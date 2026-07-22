import { supabase } from '../lib/supabase/client';
import type { OperationalReportFilters, OperationalReportRow } from '../types/reports';

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

const numericFields: Array<keyof Omit<OperationalReportRow, 'programme_id' | 'programme_title'>> = [
  'applications_submitted',
  'applications_under_review',
  'applications_accepted',
  'applications_rejected',
  'application_fees_paid_count',
  'application_fees_paid_amount',
  'new_enrollments',
  'active_enrollments',
  'tuition_paid_count',
  'tuition_paid_amount',
  'published_courses',
  'lesson_completions',
  'certificates_issued',
];

export async function getOperationalReports(filters: OperationalReportFilters): Promise<OperationalReportRow[]> {
  const { data, error } = await requireSupabase().rpc('get_operational_reports', {
    p_from: filters.from,
    p_to: filters.to,
    p_programme_id: filters.programmeId || null,
  });

  if (error) throw error;

  return ((data ?? []) as OperationalReportRow[]).map((row) => {
    const normalized = { ...row };
    numericFields.forEach((field) => {
      const value = row[field];
      normalized[field] = value === null ? null : Number(value);
    });
    return normalized;
  });
}

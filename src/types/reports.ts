export type OperationalReportRow = {
  programme_id: string;
  programme_title: string;
  applications_submitted: number | null;
  applications_under_review: number | null;
  applications_accepted: number | null;
  applications_rejected: number | null;
  application_fees_paid_count: number | null;
  application_fees_paid_amount: number | null;
  new_enrollments: number | null;
  active_enrollments: number | null;
  tuition_paid_count: number | null;
  tuition_paid_amount: number | null;
  published_courses: number | null;
  lesson_completions: number | null;
  certificates_issued: number | null;
};

export type OperationalReportFilters = {
  from: string;
  to: string;
  programmeId?: string | null;
};

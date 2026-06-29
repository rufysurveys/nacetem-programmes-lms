import type { ApplicationPaymentStatus } from './application';

export type EnrollmentStatus = 'active' | 'suspended' | 'completed';

export type Enrollment = {
  id: string;
  application_id: string;
  applicant_id: string;
  programme_id: string;
  programme_slug: string;
  programme_title: string;
  status: EnrollmentStatus;
  lms_access_granted: boolean;
  enrolled_at: string;
  created_at: string;
  updated_at: string;
};

export type TuitionPayment = {
  id: string;
  application_id: string;
  applicant_id: string;
  programme_id: string;
  programme_slug: string;
  programme_title: string;
  amount: number;
  currency: string;
  reference: string;
  status: ApplicationPaymentStatus;
  authorization_url: string | null;
  access_code: string | null;
  provider_response: Record<string, unknown> | null;
  verified_at: string | null;
  created_at: string;
  updated_at: string;
};

export type TuitionPaymentWithApplicant = TuitionPayment & {
  applicant?: {
    id: string;
    full_name: string | null;
    email: string;
  } | null;
  enrollment?: Enrollment | null;
};

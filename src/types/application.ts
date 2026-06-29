export type ApplicationStatus = 'draft' | 'submitted' | 'under_review' | 'accepted' | 'rejected';

export type ApplicationPaymentStatus = 'unpaid' | 'pending' | 'paid' | 'failed';

export type ApplicationFormData = {
  first_name: string;
  last_name: string;
  phone: string;
  address: string;
  highest_qualification: string;
  institution: string;
  graduation_year: string;
  employment_status: string;
  employer: string;
  statement_of_purpose: string;
};

export type ApplicationRecord = {
  id: string;
  applicant_id: string;
  programme_id: string;
  programme_slug: string;
  programme_title: string;
  application_fee: number;
  status: ApplicationStatus;
  payment_status: ApplicationPaymentStatus;
  payment_reference: string | null;
  form_data: ApplicationFormData;
  submitted_at: string | null;
  created_at: string;
  updated_at: string;
};

export type ApplicationDocument = {
  id: string;
  application_id: string;
  document_type: string;
  file_name: string;
  storage_path: string;
  created_at: string;
};

export type ApplicantApplication = ApplicationRecord & {
  documents: ApplicationDocument[];
};

export type ApplicationDraftInput = {
  programme_id: string;
  programme_slug: string;
  programme_title: string;
  application_fee: number;
  form_data: ApplicationFormData;
};

export type ApplicationPayment = {
  id: string;
  application_id: string;
  applicant_id: string;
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

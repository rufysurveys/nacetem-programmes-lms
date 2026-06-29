import { supabase } from '../lib/supabase/client';
import type {
  AdmissionsApplication,
  ApplicationPaymentStatus,
  ApplicationReviewNote,
  ApplicationStatus,
} from '../types/application';

const admissionsSelect = `
  id,
  applicant_id,
  programme_id,
  programme_slug,
  programme_title,
  application_fee,
  status,
  payment_status,
  payment_reference,
  form_data,
  submitted_at,
  created_at,
  updated_at,
  applicant:profiles!applications_applicant_id_fkey(id,full_name,email),
  documents:application_documents(id,application_id,document_type,file_name,storage_path,created_at),
  review_notes:application_review_notes(
    id,
    application_id,
    reviewer_id,
    note,
    created_at,
    reviewer:profiles!application_review_notes_reviewer_id_fkey(id,full_name,email)
  ),
  audit_logs:application_audit_logs(
    id,
    application_id,
    actor_id,
    previous_status,
    new_status,
    note,
    created_at,
    actor:profiles!application_audit_logs_actor_id_fkey(id,full_name,email)
  )
`;

export type AdmissionsFilters = {
  programmeSlug?: string;
  status?: ApplicationStatus | 'all';
  paymentStatus?: ApplicationPaymentStatus | 'all';
  submittedFrom?: string;
  submittedTo?: string;
};

const reviewableStatuses: ApplicationStatus[] = [
  'submitted',
  'under_review',
  'accepted',
  'rejected',
  'correction_requested',
  'on_hold',
];

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your Supabase URL and anon key to .env.local.');
  }

  return supabase;
}

export async function getAdmissionsApplications(filters: AdmissionsFilters = {}) {
  const client = requireSupabase();
  let query = client
    .from('applications')
    .select(admissionsSelect)
    .in('status', reviewableStatuses)
    .order('submitted_at', { ascending: false });

  if (filters.programmeSlug) {
    query = query.eq('programme_slug', filters.programmeSlug);
  }

  if (filters.status && filters.status !== 'all') {
    query = query.eq('status', filters.status);
  }

  if (filters.paymentStatus && filters.paymentStatus !== 'all') {
    query = query.eq('payment_status', filters.paymentStatus);
  }

  if (filters.submittedFrom) {
    query = query.gte('submitted_at', `${filters.submittedFrom}T00:00:00.000Z`);
  }

  if (filters.submittedTo) {
    query = query.lte('submitted_at', `${filters.submittedTo}T23:59:59.999Z`);
  }

  const { data, error } = await query;

  if (error) {
    throw error;
  }

  return (data ?? []) as unknown as AdmissionsApplication[];
}

export async function addApplicationReviewNote(applicationId: string, note: string) {
  const client = requireSupabase();
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error('You must be logged in to add a review note.');
  }

  const { data, error } = await client
    .from('application_review_notes')
    .insert({
      application_id: applicationId,
      reviewer_id: user.id,
      note: note.trim(),
    })
    .select(
      'id,application_id,reviewer_id,note,created_at,reviewer:profiles!application_review_notes_reviewer_id_fkey(id,full_name,email)',
    )
    .single();

  if (error) {
    throw error;
  }

  return data as unknown as ApplicationReviewNote;
}

export async function updateApplicationReviewStatus(
  applicationId: string,
  status: Exclude<ApplicationStatus, 'draft'>,
) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('applications')
    .update({ status })
    .eq('id', applicationId)
    .select(admissionsSelect)
    .single();

  if (error) {
    throw error;
  }

  return data as unknown as AdmissionsApplication;
}

export async function getApplicationDocumentUrl(storagePath: string) {
  const client = requireSupabase();
  const { data, error } = await client.storage
    .from('application-documents')
    .createSignedUrl(storagePath, 60 * 5);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

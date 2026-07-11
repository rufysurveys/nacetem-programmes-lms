import { supabase } from '../lib/supabase/client';
import type { ApplicationRecord } from '../types/application';
import type { Enrollment, TuitionPaymentWithApplicant } from '../types/enrollment';
import type { Programme } from '../types/programme';

const acceptedApplicationSelect =
  'id,applicant_id,programme_id,programme_slug,programme_title,application_fee,status,payment_status,payment_reference,form_data,submitted_at,created_at,updated_at';

const tuitionPaymentSelect = `
  id,
  application_id,
  applicant_id,
  programme_id,
  programme_slug,
  programme_title,
  amount,
  currency,
  reference,
  status,
  authorization_url,
  access_code,
  provider_response,
  verified_at,
  created_at,
  updated_at,
  applicant:profiles!tuition_payments_applicant_id_fkey(id,full_name,email)
`;

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your Supabase URL and anon key to .env.local.');
  }

  return supabase;
}

export async function getAcceptedApplicationForEnrollment(applicationId: string) {
  const client = requireSupabase();
  const { data: application, error: applicationError } = await client
    .from('applications')
    .select(acceptedApplicationSelect)
    .eq('id', applicationId)
    .eq('status', 'accepted')
    .maybeSingle();

  if (applicationError) {
    throw applicationError;
  }

  if (!application) {
    return null;
  }

  const { data: programme, error: programmeError } = await client
    .from('programmes')
    .select('*')
    .eq('id', application.programme_id)
    .maybeSingle();

  if (programmeError) {
    throw programmeError;
  }

  const { data: enrollment, error: enrollmentError } = await client
    .from('enrollments')
    .select('*')
    .eq('application_id', applicationId)
    .maybeSingle();

  if (enrollmentError) {
    throw enrollmentError;
  }

  const { data: tuitionPayment, error: paymentError } = await client
    .from('tuition_payments')
    .select(tuitionPaymentSelect)
    .eq('application_id', applicationId)
    .order('created_at', { ascending: false })
    .limit(1)
    .maybeSingle();

  if (paymentError) {
    throw paymentError;
  }

  return {
    application: application as ApplicationRecord,
    programme: programme as Programme | null,
    enrollment: enrollment as Enrollment | null,
    tuitionPayment: tuitionPayment as unknown as TuitionPaymentWithApplicant | null,
  };
}

export async function initializeTuitionPayment(applicationId: string, callbackUrl: string) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('initialize-tuition-payment', {
    body: {
      applicationId,
      callbackUrl,
    },
  });

  if (error) {
    throw error;
  }

  return data as {
    authorization_url: string;
    access_code: string;
    reference: string;
  };
}

export async function verifyTuitionPayment(reference: string) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('verify-tuition-payment', {
    body: { reference },
  });

  if (error) {
    throw error;
  }

  return data as {
    payment: TuitionPaymentWithApplicant;
    enrollment: Enrollment;
  };
}

export async function getTuitionPaymentByReference(reference: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('tuition_payments')
    .select(`${tuitionPaymentSelect}, enrollment:enrollments(*)`)
    .eq('reference', reference)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as unknown as TuitionPaymentWithApplicant | null;
}

export async function getMyActiveLmsEnrollment() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('enrollments')
    .select('id,programme_id,status,lms_access_granted')
    .eq('status', 'active')
    .eq('lms_access_granted', true)
    .limit(1)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as Pick<Enrollment, 'id' | 'programme_id' | 'status' | 'lms_access_granted'> | null;
}

export async function getFinanceTuitionPayments() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('tuition_payments')
    .select(`${tuitionPaymentSelect}, enrollment:enrollments(*)`)
    .order('created_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as unknown as TuitionPaymentWithApplicant[];
}

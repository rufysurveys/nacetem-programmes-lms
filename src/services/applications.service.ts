import { supabase } from '../lib/supabase/client';
import type {
  ApplicantApplication,
  ApplicationDocument,
  ApplicationDraftInput,
  ApplicationPayment,
  ApplicationRecord,
} from '../types/application';

const applicationFields =
  'id,applicant_id,programme_id,programme_slug,programme_title,application_fee,status,payment_status,payment_reference,form_data,submitted_at,created_at,updated_at';

const documentFields =
  'id,application_id,document_type,file_name,storage_path,created_at';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your Supabase URL and anon key to .env.local.');
  }

  return supabase;
}

function toApplication(data: unknown) {
  return data as ApplicationRecord;
}

function toDocument(data: unknown) {
  return data as ApplicationDocument;
}

function buildDocumentPath(userId: string, applicationId: string, documentType: string, file: File) {
  const extension = file.name.includes('.') ? file.name.split('.').pop() : 'pdf';
  return `${userId}/${applicationId}/${documentType}.${extension}`;
}

export async function getApplicantApplications() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('applications')
    .select(`${applicationFields}, documents:application_documents(${documentFields})`)
    .order('updated_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as ApplicantApplication[];
}

export async function getDraftApplicationForProgramme(programmeId: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('applications')
    .select(`${applicationFields}, documents:application_documents(${documentFields})`)
    .eq('programme_id', programmeId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as ApplicantApplication | null;
}

export async function saveApplicationDraft(input: ApplicationDraftInput) {
  const client = requireSupabase();
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error('You must be logged in to save an application.');
  }

  const { data: existing, error: existingError } = await client
    .from('applications')
    .select('id,status')
    .eq('programme_id', input.programme_id)
    .maybeSingle();

  if (existingError) {
    throw existingError;
  }

  if (existing && existing.status !== 'draft') {
    throw new Error('This application has already been submitted.');
  }

  const basePayload = {
    applicant_id: user.id,
    programme_id: input.programme_id,
    programme_slug: input.programme_slug,
    programme_title: input.programme_title,
    application_fee: input.application_fee,
    form_data: input.form_data,
    status: 'draft',
  };

  if (existing) {
    const { data, error } = await client
      .from('applications')
      .update(basePayload)
      .eq('id', existing.id)
      .select(applicationFields)
      .single();

    if (error) {
      throw error;
    }

    return toApplication(data);
  }

  const { data, error } = await client
    .from('applications')
    .insert({ ...basePayload, payment_status: 'unpaid' })
    .select(applicationFields)
    .single();

  if (error) {
    throw error;
  }

  return toApplication(data);
}

export async function uploadApplicationDocument(
  applicationId: string,
  documentType: string,
  file: File,
) {
  const client = requireSupabase();
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error('You must be logged in to upload documents.');
  }

  const storagePath = buildDocumentPath(user.id, applicationId, documentType, file);
  const { error: uploadError } = await client.storage
    .from('application-documents')
    .upload(storagePath, file, { upsert: true });

  if (uploadError) {
    throw uploadError;
  }

  const { data, error } = await client
    .from('application_documents')
    .upsert(
      {
        application_id: applicationId,
        applicant_id: user.id,
        document_type: documentType,
        file_name: file.name,
        storage_path: storagePath,
      },
      { onConflict: 'application_id,document_type' },
    )
    .select(documentFields)
    .single();

  if (error) {
    throw error;
  }

  return toDocument(data);
}

export async function initializeApplicationPayment(applicationId: string, callbackUrl: string) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('initialize-application-payment', {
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

export async function verifyApplicationPayment(reference: string) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('verify-application-payment', {
    body: { reference },
  });

  if (error) {
    throw error;
  }

  return data as {
    application: ApplicationRecord;
    payment: ApplicationPayment;
  };
}

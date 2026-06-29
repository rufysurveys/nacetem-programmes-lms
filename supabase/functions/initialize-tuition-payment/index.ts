import { createClient } from 'https://esm.sh/@supabase/supabase-js@2.45.4';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function jsonResponse(body: Record<string, unknown>, status = 200) {
  return new Response(JSON.stringify(body), {
    status,
    headers: { ...corsHeaders, 'Content-Type': 'application/json' },
  });
}

function buildCallbackUrl(callbackUrl: string, reference: string) {
  const separator = callbackUrl.includes('?') ? '&' : '?';
  return `${callbackUrl}${separator}reference=${encodeURIComponent(reference)}`;
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');
    const paystackSecretKey = Deno.env.get('PAYSTACK_SECRET_KEY');

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey || !paystackSecretKey) {
      return jsonResponse({ error: 'Tuition payment service is not configured.' }, 500);
    }

    const authorizationHeader = request.headers.get('Authorization');

    if (!authorizationHeader) {
      return jsonResponse({ error: 'Authentication is required.' }, 401);
    }

    const { applicationId, callbackUrl } = await request.json();

    if (!applicationId || !callbackUrl) {
      return jsonResponse({ error: 'Application ID and callback URL are required.' }, 400);
    }

    const userClient = createClient(supabaseUrl, supabaseAnonKey, {
      global: { headers: { Authorization: authorizationHeader } },
    });
    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);
    const {
      data: { user },
      error: userError,
    } = await userClient.auth.getUser();

    if (userError || !user) {
      return jsonResponse({ error: 'Authentication is required.' }, 401);
    }

    const { data: application, error: applicationError } = await adminClient
      .from('applications')
      .select('id,applicant_id,programme_id,programme_slug,programme_title,status')
      .eq('id', applicationId)
      .eq('applicant_id', user.id)
      .single();

    if (applicationError || !application) {
      return jsonResponse({ error: 'Application was not found.' }, 404);
    }

    if (application.status !== 'accepted') {
      return jsonResponse({ error: 'Only accepted applicants can pay tuition.' }, 403);
    }

    const { data: existingEnrollment } = await adminClient
      .from('enrollments')
      .select('id')
      .eq('application_id', application.id)
      .maybeSingle();

    if (existingEnrollment) {
      return jsonResponse({ error: 'Enrollment already exists for this application.' }, 409);
    }

    const { data: programme, error: programmeError } = await adminClient
      .from('programmes')
      .select('id,title,slug,tuition_fee')
      .eq('id', application.programme_id)
      .single();

    if (programmeError || !programme) {
      return jsonResponse({ error: 'Programme was not found.' }, 404);
    }

    if (!programme.tuition_fee || programme.tuition_fee <= 0) {
      return jsonResponse({ error: 'Tuition fee has not been configured for this programme.' }, 400);
    }

    const randomBytes = new Uint8Array(8);
    crypto.getRandomValues(randomBytes);
    const randomPart = Array.from(randomBytes)
      .map((value) => value.toString(16).padStart(2, '0'))
      .join('');
    const reference = `NACTUI-${Date.now()}-${randomPart}`;

    const paystackResponse = await fetch('https://api.paystack.co/transaction/initialize', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${paystackSecretKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        email: user.email,
        amount: programme.tuition_fee,
        currency: 'NGN',
        reference,
        callback_url: buildCallbackUrl(callbackUrl, reference),
        metadata: {
          payment_type: 'tuition',
          application_id: application.id,
          applicant_id: user.id,
          programme_id: programme.id,
          programme_slug: programme.slug,
          programme_title: programme.title,
        },
      }),
    });
    const paystackResult = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackResult.status) {
      return jsonResponse(
        { error: paystackResult.message ?? 'Unable to initialize Paystack tuition payment.' },
        502,
      );
    }

    const paymentData = paystackResult.data;

    const { error: paymentError } = await adminClient.from('tuition_payments').insert({
      application_id: application.id,
      applicant_id: user.id,
      programme_id: programme.id,
      programme_slug: programme.slug,
      programme_title: programme.title,
      amount: programme.tuition_fee,
      currency: 'NGN',
      reference,
      status: 'pending',
      authorization_url: paymentData.authorization_url,
      access_code: paymentData.access_code,
      provider_response: paystackResult,
    });

    if (paymentError) {
      return jsonResponse({ error: paymentError.message }, 500);
    }

    return jsonResponse({
      authorization_url: paymentData.authorization_url,
      access_code: paymentData.access_code,
      reference,
    });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : 'Unable to initialize tuition payment.' },
      500,
    );
  }
});

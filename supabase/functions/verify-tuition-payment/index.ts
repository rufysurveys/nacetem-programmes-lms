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

    const { reference } = await request.json();

    if (!reference) {
      return jsonResponse({ error: 'Payment reference is required.' }, 400);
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

    const { data: payment, error: paymentError } = await adminClient
      .from('tuition_payments')
      .select(
        'id,application_id,applicant_id,programme_id,programme_slug,programme_title,amount,currency,reference,status',
      )
      .eq('reference', reference)
      .eq('applicant_id', user.id)
      .single();

    if (paymentError || !payment) {
      return jsonResponse({ error: 'Tuition payment reference was not found.' }, 404);
    }

    const { data: application, error: applicationError } = await adminClient
      .from('applications')
      .select('id,status')
      .eq('id', payment.application_id)
      .eq('applicant_id', user.id)
      .single();

    if (applicationError || !application || application.status !== 'accepted') {
      return jsonResponse({ error: 'Only accepted applications can be enrolled.' }, 403);
    }

    const paystackResponse = await fetch(
      `https://api.paystack.co/transaction/verify/${encodeURIComponent(reference)}`,
      {
        method: 'GET',
        headers: {
          Authorization: `Bearer ${paystackSecretKey}`,
        },
      },
    );
    const paystackResult = await paystackResponse.json();

    if (!paystackResponse.ok || !paystackResult.status) {
      await adminClient
        .from('tuition_payments')
        .update({ status: 'failed', provider_response: paystackResult })
        .eq('id', payment.id);

      return jsonResponse(
        { error: paystackResult.message ?? 'Unable to verify Paystack tuition payment.' },
        502,
      );
    }

    const transaction = paystackResult.data;
    const verified =
      transaction.status === 'success' &&
      transaction.amount === payment.amount &&
      transaction.currency === payment.currency;

    if (!verified) {
      await adminClient
        .from('tuition_payments')
        .update({ status: 'failed', provider_response: paystackResult })
        .eq('id', payment.id);

      return jsonResponse({ error: 'Tuition payment verification failed.' }, 400);
    }

    const { data: updatedPayment, error: updatePaymentError } = await adminClient
      .from('tuition_payments')
      .update({
        status: 'paid',
        provider_response: paystackResult,
        verified_at: new Date().toISOString(),
      })
      .eq('id', payment.id)
      .select('*')
      .single();

    if (updatePaymentError) {
      return jsonResponse({ error: updatePaymentError.message }, 500);
    }

    const { data: enrollment, error: enrollmentError } = await adminClient
      .from('enrollments')
      .upsert(
        {
          application_id: payment.application_id,
          applicant_id: user.id,
          programme_id: payment.programme_id,
          programme_slug: payment.programme_slug,
          programme_title: payment.programme_title,
          status: 'active',
          lms_access_granted: true,
        },
        { onConflict: 'application_id' },
      )
      .select('*')
      .single();

    if (enrollmentError) {
      return jsonResponse({ error: enrollmentError.message }, 500);
    }

    const { error: profileError } = await adminClient
      .from('profiles')
      .update({ role: 'student' })
      .eq('id', user.id);

    if (profileError) {
      return jsonResponse({ error: profileError.message }, 500);
    }

    return jsonResponse({
      payment: updatedPayment,
      enrollment,
    });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : 'Unable to verify tuition payment.' },
      500,
    );
  }
});

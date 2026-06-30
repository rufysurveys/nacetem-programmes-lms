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
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseServiceRoleKey) {
      return jsonResponse({ error: 'Certificate verification is not configured.' }, 500);
    }

    const { code } = await request.json();

    if (!code) {
      return jsonResponse({ error: 'Verification code is required.' }, 400);
    }

    const adminClient = createClient(supabaseUrl, supabaseServiceRoleKey);
    const { data: certificate, error } = await adminClient
      .from('lms_certificates')
      .select('id,student_id,enrollment_id,course_id,programme_id,certificate_number,verification_code,issued_at, student:profiles(id,full_name,email), course:lms_courses(id,title), programme:programmes(id,title)')
      .eq('verification_code', String(code).trim())
      .maybeSingle();

    if (error) {
      return jsonResponse({ error: error.message }, 500);
    }

    return jsonResponse({ certificate: certificate ?? null });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : 'Unable to verify certificate.' },
      500,
    );
  }
});

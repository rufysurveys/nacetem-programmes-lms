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

function makeVerificationCode() {
  const bytes = new Uint8Array(6);
  crypto.getRandomValues(bytes);
  return Array.from(bytes)
    .map((value) => value.toString(16).padStart(2, '0'))
    .join('')
    .toUpperCase();
}

Deno.serve(async (request) => {
  if (request.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const supabaseUrl = Deno.env.get('SUPABASE_URL');
    const supabaseAnonKey = Deno.env.get('SUPABASE_ANON_KEY');
    const supabaseServiceRoleKey = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY');

    if (!supabaseUrl || !supabaseAnonKey || !supabaseServiceRoleKey) {
      return jsonResponse({ error: 'Quiz service is not configured.' }, 500);
    }

    const authorizationHeader = request.headers.get('Authorization');

    if (!authorizationHeader) {
      return jsonResponse({ error: 'Authentication is required.' }, 401);
    }

    const { quizId, answers } = await request.json();

    if (!quizId || !answers || typeof answers !== 'object') {
      return jsonResponse({ error: 'Quiz ID and answers are required.' }, 400);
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

    const { data: quiz, error: quizError } = await adminClient
      .from('lms_quizzes')
      .select('id,course_id,title,pass_mark,is_published, course:lms_courses(id,programme_id,is_published,title)')
      .eq('id', quizId)
      .single();

    if (quizError || !quiz || !quiz.is_published || !quiz.course?.is_published) {
      return jsonResponse({ error: 'Quiz was not found.' }, 404);
    }

    const { data: enrollment, error: enrollmentError } = await adminClient
      .from('enrollments')
      .select('id,programme_id,status,lms_access_granted')
      .eq('applicant_id', user.id)
      .eq('programme_id', quiz.course.programme_id)
      .eq('status', 'active')
      .eq('lms_access_granted', true)
      .maybeSingle();

    if (enrollmentError || !enrollment) {
      return jsonResponse({ error: 'You are not enrolled for this quiz.' }, 403);
    }

    const { data: lessons, error: lessonsError } = await adminClient
      .from('lms_lessons')
      .select('id, module:lms_modules!inner(course_id)')
      .eq('module.course_id', quiz.course_id);

    if (lessonsError) {
      return jsonResponse({ error: lessonsError.message }, 500);
    }

    const lessonIds = (lessons ?? []).map((lesson) => lesson.id);

    if (lessonIds.length === 0) {
      return jsonResponse({ error: 'This course has no lessons to complete before the quiz.' }, 400);
    }

    const { data: completions, error: completionsError } = await adminClient
      .from('lesson_completions')
      .select('lesson_id')
      .eq('student_id', user.id)
      .in('lesson_id', lessonIds);

    if (completionsError) {
      return jsonResponse({ error: completionsError.message }, 500);
    }

    if ((completions ?? []).length < lessonIds.length) {
      return jsonResponse({ error: 'Complete all course lessons before taking the quiz.' }, 403);
    }

    const { data: questions, error: questionsError } = await adminClient
      .from('lms_quiz_questions')
      .select('id,points, answer:lms_quiz_answer_keys(correct_option_index)')
      .eq('quiz_id', quiz.id);

    if (questionsError) {
      return jsonResponse({ error: questionsError.message }, 500);
    }

    if (!questions || questions.length === 0) {
      return jsonResponse({ error: 'This quiz has no questions.' }, 400);
    }

    const totalPoints = questions.reduce((sum, question) => sum + question.points, 0);
    const earnedPoints = questions.reduce((sum, question) => {
      const answer = Array.isArray(question.answer) ? question.answer[0] : question.answer;
      return Number(answers[question.id]) === answer?.correct_option_index
        ? sum + question.points
        : sum;
    }, 0);
    const score = Math.round((earnedPoints / totalPoints) * 100);
    const passed = score >= quiz.pass_mark;

    const { data: attempt, error: attemptError } = await adminClient
      .from('lms_quiz_attempts')
      .insert({
        quiz_id: quiz.id,
        course_id: quiz.course_id,
        student_id: user.id,
        score,
        passed,
        answers,
      })
      .select('*')
      .single();

    if (attemptError) {
      return jsonResponse({ error: attemptError.message }, 500);
    }

    let certificate = null;

    if (passed) {
      const certificateNumber = `NACETEM-${new Date().getFullYear()}-${makeVerificationCode()}`;
      const verificationCode = makeVerificationCode();
      const { data: createdCertificate, error: certificateError } = await adminClient
        .from('lms_certificates')
        .upsert(
          {
            student_id: user.id,
            enrollment_id: enrollment.id,
            course_id: quiz.course_id,
            programme_id: quiz.course.programme_id,
            certificate_number: certificateNumber,
            verification_code: verificationCode,
          },
          { onConflict: 'student_id,course_id', ignoreDuplicates: true },
        )
        .select('*')
        .maybeSingle();

      if (certificateError) {
        return jsonResponse({ error: certificateError.message }, 500);
      }

      if (createdCertificate) {
        certificate = createdCertificate;
      } else {
        const { data: existingCertificate } = await adminClient
          .from('lms_certificates')
          .select('*')
          .eq('student_id', user.id)
          .eq('course_id', quiz.course_id)
          .maybeSingle();
        certificate = existingCertificate;
      }
    }

    return jsonResponse({ attempt, certificate });
  } catch (error) {
    return jsonResponse(
      { error: error instanceof Error ? error.message : 'Unable to submit quiz attempt.' },
      500,
    );
  }
});

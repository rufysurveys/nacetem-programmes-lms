import { supabase } from '../lib/supabase/client';
import { isFinanceRole } from '../lib/auth/roles';
import { getProgrammeImageUrl } from '../lib/utils/programmeImages';
import type { UserRole } from '../types/auth';
import type {
  LmsAdminCourse,
  LmsAdminOverview,
  LmsCourse,
  LmsCourseProgress,
  LmsCourseStudentProgress,
  LmsCourseWithModules,
  LmsCertificate,
  LmsLesson,
  LmsModule,
  LmsQuiz,
  LmsQuizAttempt,
  LmsQuizQuestion,
  LmsRecentActivityItem,
} from '../types/lms';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your Supabase URL and anon key to .env.local.');
  }

  return supabase;
}

async function getCurrentUserId(client: ReturnType<typeof requireSupabase>) {
  const {
    data: { user },
    error,
  } = await client.auth.getUser();

  if (error) {
    throw error;
  }

  return user?.id ?? null;
}

function videoEmbedUrl(url: string) {
  try {
    const parsed = new URL(url);

    if (parsed.hostname.includes('youtube.com')) {
      const videoId = parsed.searchParams.get('v');
      return videoId ? `https://www.youtube.com/embed/${videoId}` : url;
    }

    if (parsed.hostname.includes('youtu.be')) {
      return `https://www.youtube.com/embed/${parsed.pathname.replace('/', '')}`;
    }

    if (parsed.hostname.includes('vimeo.com')) {
      return `https://player.vimeo.com/video/${parsed.pathname.replace('/', '')}`;
    }

    return url;
  } catch {
    return url;
  }
}

export { videoEmbedUrl };

export async function getStudentCourses() {
  const client = requireSupabase();
  const { data: courses, error } = await client
    .from('lms_courses')
    .select(
      'id,programme_id,title,description,is_published,sort_order,created_at,updated_at,content_status, programme:programmes(title,slug,hero_image_url), modules:lms_modules(id, lessons:lms_lessons(id))',
    )
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw error;
  }

  const userId = await getCurrentUserId(client);
  let completionsQuery = client.from('lesson_completions').select('lesson_id,completed_at');

  // Scope to the signed-in learner explicitly rather than relying only on
  // RLS to do it - admin/super_admin can read every learner's completion
  // rows, and an unfiltered query here would otherwise attribute every
  // student's progress to whichever staff member is viewing the page.
  if (userId) {
    completionsQuery = completionsQuery.eq('student_id', userId);
  }

  const { data: completions, error: completionError } = await completionsQuery;

  if (completionError) {
    throw completionError;
  }

  const completedLessonMap = new Map<string, string>();
  (completions ?? []).forEach((completion) => {
    completedLessonMap.set(completion.lesson_id, completion.completed_at);
  });

  return (courses ?? []).map((course) => {
    const modules = (course.modules ?? []) as Array<{ lessons?: Array<{ id: string }> }>;
    const lessons = modules.flatMap((module) => module.lessons ?? []);
    const programme = course.programme as { title?: string; slug?: string; hero_image_url?: string | null } | null;
    const resolvedImageUrl = programme?.slug
      ? getProgrammeImageUrl({ slug: programme.slug, hero_image_url: programme.hero_image_url ?? null })
      : (programme?.hero_image_url ?? null);
    const lastActivityAt = lessons.reduce<string | null>((latest, lesson) => {
      const completedAt = completedLessonMap.get(lesson.id);

      if (!completedAt) {
        return latest;
      }

      return !latest || completedAt > latest ? completedAt : latest;
    }, null);

    return {
      id: course.id,
      programme_id: course.programme_id,
      title: course.title,
      description: course.description,
      is_published: course.is_published,
      sort_order: course.sort_order,
      created_at: course.created_at,
      updated_at: course.updated_at,
      content_status: course.content_status,
      programme_title: programme?.title ?? 'Programme',
      programme_hero_image_url: resolvedImageUrl,
      total_lessons: lessons.length,
      completed_lessons: lessons.filter((lesson) => completedLessonMap.has(lesson.id)).length,
      module_count: modules.length,
      last_activity_at: lastActivityAt,
    };
  }) as LmsCourseProgress[];
}

export async function getStudentCourseDetail(courseId: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('lms_courses')
    .select(
      'id,programme_id,title,description,is_published,sort_order,created_at,updated_at, modules:lms_modules(id,course_id,title,description,sort_order,created_at,updated_at, lessons:lms_lessons(id,module_id,title,content,video_url,manual_file_name,manual_storage_path,sort_order,created_at,updated_at)), quizzes:lms_quizzes(id,course_id,title,pass_mark,is_published,created_at,updated_at, questions:lms_quiz_questions(id,quiz_id,question,options,points,sort_order,created_at))',
    )
    .eq('id', courseId)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  if (!data) {
    return null;
  }

  const modules = ((data.modules ?? []) as LmsCourseWithModules['modules'])
    .map((module) => ({
      ...module,
      lessons: [...(module.lessons ?? [])].sort((a, b) => a.sort_order - b.sort_order),
    }))
    .sort((a, b) => a.sort_order - b.sort_order);

  const userId = await getCurrentUserId(client);
  let completionsQuery = client.from('lesson_completions').select('lesson_id');

  // Same reasoning as getStudentCourses(): scope explicitly to the
  // signed-in user so an admin/super_admin previewing this course does not
  // see every learner's completions merged into one set.
  if (userId) {
    completionsQuery = completionsQuery.eq('student_id', userId);
  }

  const { data: completions, error: completionError } = await completionsQuery;

  if (completionError) {
    throw completionError;
  }

  return {
    course: { ...data, modules } as LmsCourseWithModules,
    completedLessonIds: new Set((completions ?? []).map((completion) => completion.lesson_id)),
  };
}

export async function getStudentQuiz(courseId: string, quizId: string) {
  const client = requireSupabase();
  const courseContext = await getStudentCourseDetail(courseId);

  if (!courseContext) {
    return null;
  }

  const quiz = (courseContext.course.quizzes ?? []).find((item) => item.id === quizId) ?? null;

  if (!quiz) {
    return null;
  }

  const totalLessons = courseContext.course.modules.flatMap((module) => module.lessons).length;
  const completedLessons = courseContext.completedLessonIds.size;
  const canTakeQuiz = totalLessons > 0 && completedLessons >= totalLessons;

  const { data: attempts, error: attemptsError } = await client
    .from('lms_quiz_attempts')
    .select('*')
    .eq('quiz_id', quizId)
    .order('submitted_at', { ascending: false });

  if (attemptsError) {
    throw attemptsError;
  }

  const { data: certificates, error: certificateError } = await client
    .from('lms_certificates')
    .select('id,student_id,enrollment_id,course_id,programme_id,certificate_number,verification_code,issued_at, course:lms_courses(id,title), programme:programmes(id,title)')
    .eq('course_id', courseId)
    .order('issued_at', { ascending: false });

  if (certificateError) {
    throw certificateError;
  }

  return {
    course: courseContext.course,
    quiz: quiz as LmsQuiz & { questions: LmsQuizQuestion[] },
    canTakeQuiz,
    totalLessons,
    completedLessons,
    attempts: (attempts ?? []) as LmsQuizAttempt[],
    certificate: ((certificates ?? [])[0] ?? null) as unknown as LmsCertificate | null,
  };
}

export async function markLessonComplete(lessonId: string) {
  const client = requireSupabase();
  const {
    data: { user },
    error: userError,
  } = await client.auth.getUser();

  if (userError) {
    throw userError;
  }

  if (!user) {
    throw new Error('You must be logged in to complete lessons.');
  }

  const { error } = await client
    .from('lesson_completions')
    .upsert({ lesson_id: lessonId, student_id: user.id }, { onConflict: 'lesson_id,student_id' });

  if (error) {
    throw error;
  }
}

export async function getLmsMaterialUrl(storagePath: string) {
  const client = requireSupabase();
  const { data, error } = await client.storage
    .from('lms-materials')
    .createSignedUrl(storagePath, 60 * 10);

  if (error) {
    throw error;
  }

  return data.signedUrl;
}

export async function getAdminLmsCourses() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('lms_courses')
    .select(
      'id,programme_id,title,description,is_published,sort_order,created_at,updated_at,source,content_status,imported_at,legacy_reference, programme:programmes(id,title,slug,hero_image_url), modules:lms_modules(id,course_id,title,description,sort_order,created_at,updated_at, lessons:lms_lessons(id,module_id,title,content,video_url,manual_file_name,manual_storage_path,sort_order,created_at,updated_at)), quizzes:lms_quizzes(id,course_id,title,pass_mark,is_published,created_at,updated_at, questions:lms_quiz_questions(id,quiz_id,question,options,points,sort_order,created_at))',
    )
    .order('sort_order', { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as unknown as LmsAdminCourse[];
}

export async function createLmsCourse(values: {
  programme_id: string;
  title: string;
  description: string;
  is_published: boolean;
  sort_order: number;
}) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('lms_courses')
    .insert(values)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as LmsCourse;
}

export async function updateLmsCourse(id: string, values: Partial<LmsCourse>) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('lms_courses')
    .update(values)
    .eq('id', id)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as LmsCourse;
}

export async function createLmsModule(values: {
  course_id: string;
  title: string;
  description: string;
  sort_order: number;
}) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('lms_modules')
    .insert(values)
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as LmsModule;
}

export async function createLmsLesson(values: {
  module_id: string;
  title: string;
  content: string;
  video_url: string;
  sort_order: number;
  manual_file?: File | null;
  programme_id: string;
  course_id: string;
}) {
  const client = requireSupabase();
  let manual_file_name: string | null = null;
  let manual_storage_path: string | null = null;

  if (values.manual_file) {
    const extension = values.manual_file.name.includes('.')
      ? values.manual_file.name.split('.').pop()
      : 'pdf';
    manual_file_name = values.manual_file.name;
    manual_storage_path = `${values.programme_id}/${values.course_id}/${values.module_id}/${Date.now()}.${extension}`;
    const { error: uploadError } = await client.storage
      .from('lms-materials')
      .upload(manual_storage_path, values.manual_file, { upsert: true });

    if (uploadError) {
      throw uploadError;
    }
  }

  const { data, error } = await client
    .from('lms_lessons')
    .insert({
      module_id: values.module_id,
      title: values.title,
      content: values.content,
      video_url: values.video_url.trim() || null,
      manual_file_name,
      manual_storage_path,
      sort_order: values.sort_order,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as LmsLesson;
}

export async function createLmsQuiz(values: {
  course_id: string;
  title: string;
  pass_mark: number;
  is_published: boolean;
}) {
  const client = requireSupabase();
  const { data, error } = await client.from('lms_quizzes').insert(values).select('*').single();

  if (error) {
    throw error;
  }

  return data as LmsQuiz;
}

export async function createLmsQuizQuestion(values: {
  quiz_id: string;
  question: string;
  options: string[];
  correct_option_index: number;
  points: number;
  sort_order: number;
}) {
  const client = requireSupabase();
  const { data: question, error } = await client
    .from('lms_quiz_questions')
    .insert({
      quiz_id: values.quiz_id,
      question: values.question,
      options: values.options,
      points: values.points,
      sort_order: values.sort_order,
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  const { error: answerError } = await client.from('lms_quiz_answer_keys').insert({
    question_id: question.id,
    correct_option_index: values.correct_option_index,
  });

  if (answerError) {
    throw answerError;
  }

  return question as LmsQuizQuestion;
}

export async function submitQuizAttempt(quizId: string, answers: Record<string, number>) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('submit-quiz-attempt', {
    body: { quizId, answers },
  });

  if (error) {
    throw error;
  }

  return data as {
    attempt: LmsQuizAttempt;
    certificate: LmsCertificate | null;
  };
}

export async function getStudentCertificates() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('lms_certificates')
    .select('id,student_id,enrollment_id,course_id,programme_id,certificate_number,verification_code,issued_at, course:lms_courses(id,title), programme:programmes(id,title)')
    .order('issued_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as unknown as LmsCertificate[];
}

export async function getAdminCertificates() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('lms_certificates')
    .select('id,student_id,enrollment_id,course_id,programme_id,certificate_number,verification_code,issued_at, student:profiles(id,full_name,email), course:lms_courses(id,title), programme:programmes(id,title)')
    .order('issued_at', { ascending: false });

  if (error) {
    throw error;
  }

  return (data ?? []) as unknown as LmsCertificate[];
}

export async function verifyCertificateCode(code: string) {
  const client = requireSupabase();
  const { data, error } = await client.functions.invoke('verify-certificate', {
    body: { code },
  });

  if (error) {
    throw error;
  }

  return data.certificate as LmsCertificate | null;
}

export async function getRecentLmsActivity(limit = 5) {
  const client = requireSupabase();
  const [{ data: completions, error: completionsError }, { data: attempts, error: attemptsError }] =
    await Promise.all([
      client
        .from('lesson_completions')
        .select('id,completed_at,lesson:lms_lessons(title)')
        .order('completed_at', { ascending: false })
        .limit(limit),
      client
        .from('lms_quiz_attempts')
        .select('id,submitted_at,passed,quiz:lms_quizzes(title)')
        .order('submitted_at', { ascending: false })
        .limit(limit),
    ]);

  if (completionsError) {
    throw completionsError;
  }

  if (attemptsError) {
    throw attemptsError;
  }

  const completionItems: LmsRecentActivityItem[] = (completions ?? []).map((completion) => ({
    type: 'lesson_completed',
    id: completion.id,
    occurredAt: completion.completed_at,
    lessonTitle: (completion.lesson as { title?: string } | null)?.title ?? 'Lesson',
  }));

  const attemptItems: LmsRecentActivityItem[] = (attempts ?? []).map((attempt) => ({
    type: 'quiz_attempt',
    id: attempt.id,
    occurredAt: attempt.submitted_at,
    quizTitle: (attempt.quiz as { title?: string } | null)?.title ?? 'Quiz',
    passed: attempt.passed,
  }));

  return [...completionItems, ...attemptItems]
    .sort((a, b) => new Date(b.occurredAt).getTime() - new Date(a.occurredAt).getTime())
    .slice(0, limit);
}

export async function getAdminLmsOverview(role?: UserRole | null) {
  const client = requireSupabase();

  // enrollments RLS only grants an all-rows read to super_admin/finance_officer
  // ("Finance reviewers can read all enrollments", is_finance_reviewer()) - a
  // plain admin's own applicant_id never matches any enrollment, so an
  // unconditional count query would silently return 0 and mislabel the
  // dashboard as "no active enrolments" instead of "not visible to this role".
  const canReadAllEnrollments = isFinanceRole(role);

  const [
    { count: totalCourses, error: totalError },
    { count: publishedCourses, error: publishedError },
    enrollmentsResult,
    { count: certificatesIssued, error: certificatesError },
  ] = await Promise.all([
    client.from('lms_courses').select('id', { count: 'exact', head: true }),
    client.from('lms_courses').select('id', { count: 'exact', head: true }).eq('is_published', true),
    canReadAllEnrollments
      ? client.from('enrollments').select('id', { count: 'exact', head: true }).eq('status', 'active')
      : Promise.resolve({ count: null, error: null }),
    client.from('lms_certificates').select('id', { count: 'exact', head: true }),
  ]);

  if (totalError) {
    throw totalError;
  }

  if (publishedError) {
    throw publishedError;
  }

  if (enrollmentsResult.error) {
    throw enrollmentsResult.error;
  }

  if (certificatesError) {
    throw certificatesError;
  }

  const total = totalCourses ?? 0;
  const published = publishedCourses ?? 0;

  return {
    totalCourses: total,
    publishedCourses: published,
    draftCourses: total - published,
    activeEnrollments: canReadAllEnrollments ? enrollmentsResult.count ?? 0 : null,
    certificatesIssued: certificatesIssued ?? 0,
  } as LmsAdminOverview;
}

export async function getCourseStudentProgress(courseId: string): Promise<LmsCourseStudentProgress[]> {
  const { data, error } = await requireSupabase().rpc('get_course_student_progress', {
    p_course_id: courseId,
  });

  if (error) {
    throw error;
  }

  const rows = (data ?? []) as Array<
    Omit<LmsCourseStudentProgress, 'total_lessons' | 'completed_lessons'> & {
      total_lessons: number | string;
      completed_lessons: number | string;
    }
  >;

  return rows.map((row) => ({
    ...row,
    total_lessons: Number(row.total_lessons),
    completed_lessons: Number(row.completed_lessons),
  }));
}

export async function getLmsCourseSummary(courseId: string): Promise<Pick<LmsCourse, 'id' | 'title'> | null> {
  const { data, error } = await requireSupabase()
    .from('lms_courses')
    .select('id,title')
    .eq('id', courseId)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data as Pick<LmsCourse, 'id' | 'title'> | null;
}

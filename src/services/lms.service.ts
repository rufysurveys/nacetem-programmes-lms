import { supabase } from '../lib/supabase/client';
import type {
  LmsAdminCourse,
  LmsCourse,
  LmsCourseProgress,
  LmsCourseWithModules,
  LmsCertificate,
  LmsLesson,
  LmsModule,
  LmsQuiz,
  LmsQuizAttempt,
  LmsQuizQuestion,
} from '../types/lms';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your Supabase URL and anon key to .env.local.');
  }

  return supabase;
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
      'id,programme_id,title,description,is_published,sort_order,created_at,updated_at, programme:programmes(title), modules:lms_modules(id, lessons:lms_lessons(id))',
    )
    .eq('is_published', true)
    .order('sort_order', { ascending: true });

  if (error) {
    throw error;
  }

  const { data: completions, error: completionError } = await client
    .from('lesson_completions')
    .select('lesson_id');

  if (completionError) {
    throw completionError;
  }

  const completedLessonIds = new Set((completions ?? []).map((completion) => completion.lesson_id));

  return (courses ?? []).map((course) => {
    const modules = (course.modules ?? []) as Array<{ lessons?: Array<{ id: string }> }>;
    const lessons = modules.flatMap((module) => module.lessons ?? []);

    return {
      id: course.id,
      programme_id: course.programme_id,
      title: course.title,
      description: course.description,
      is_published: course.is_published,
      sort_order: course.sort_order,
      created_at: course.created_at,
      updated_at: course.updated_at,
      programme_title: (course.programme as { title?: string } | null)?.title ?? 'Programme',
      total_lessons: lessons.length,
      completed_lessons: lessons.filter((lesson) => completedLessonIds.has(lesson.id)).length,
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

  const { data: completions, error: completionError } = await client
    .from('lesson_completions')
    .select('lesson_id');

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
      'id,programme_id,title,description,is_published,sort_order,created_at,updated_at, programme:programmes(id,title), modules:lms_modules(id,course_id,title,description,sort_order,created_at,updated_at, lessons:lms_lessons(id,module_id,title,content,video_url,manual_file_name,manual_storage_path,sort_order,created_at,updated_at)), quizzes:lms_quizzes(id,course_id,title,pass_mark,is_published,created_at,updated_at, questions:lms_quiz_questions(id,quiz_id,question,options,points,sort_order,created_at))',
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

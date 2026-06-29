import { supabase } from '../lib/supabase/client';
import type {
  LmsAdminCourse,
  LmsCourse,
  LmsCourseProgress,
  LmsCourseWithModules,
  LmsLesson,
  LmsModule,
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
      'id,programme_id,title,description,is_published,sort_order,created_at,updated_at, modules:lms_modules(id,course_id,title,description,sort_order,created_at,updated_at, lessons:lms_lessons(id,module_id,title,content,video_url,manual_file_name,manual_storage_path,sort_order,created_at,updated_at))',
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
      'id,programme_id,title,description,is_published,sort_order,created_at,updated_at, programme:programmes(id,title), modules:lms_modules(id,course_id,title,description,sort_order,created_at,updated_at, lessons:lms_lessons(id,module_id,title,content,video_url,manual_file_name,manual_storage_path,sort_order,created_at,updated_at))',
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

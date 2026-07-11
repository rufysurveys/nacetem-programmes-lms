import { supabase } from '../lib/supabase/client';
import type { AssignedCourse } from '../types/instructor';

function requireSupabase() {
  if (!supabase) throw new Error('Supabase is not configured.');
  return supabase;
}

async function currentUserId() {
  const client = requireSupabase();
  const { data, error } = await client.auth.getUser();
  if (error) throw error;
  if (!data.user) throw new Error('You must be signed in.');
  return data.user.id;
}

/**
 * Courses the signed-in instructor is assigned to, per public.lms_course_instructors.
 * RLS on that table already scopes rows to `instructor_id = auth.uid()`, so no
 * explicit filter is required here beyond the join itself.
 */
export async function getAssignedCourses(): Promise<AssignedCourse[]> {
  const { data, error } = await requireSupabase()
    .from('lms_course_instructors')
    .select(
      'course:lms_courses(id,title,description,is_published,programme:programmes(title))',
    );

  if (error) throw error;

  return ((data ?? []) as unknown as Array<{
    course: {
      id: string;
      title: string;
      description: string;
      is_published: boolean;
      programme: { title: string } | null;
    } | null;
  }>)
    .filter((row) => row.course !== null)
    .map((row) => ({
      id: row.course!.id,
      title: row.course!.title,
      description: row.course!.description,
      is_published: row.course!.is_published,
      programme_title: row.course!.programme?.title ?? null,
    }));
}

export async function isAssignedToCourse(courseId: string): Promise<boolean> {
  const userId = await currentUserId();
  const { count, error } = await requireSupabase()
    .from('lms_course_instructors')
    .select('course_id', { count: 'exact', head: true })
    .eq('course_id', courseId)
    .eq('instructor_id', userId);

  if (error) throw error;
  return (count ?? 0) > 0;
}

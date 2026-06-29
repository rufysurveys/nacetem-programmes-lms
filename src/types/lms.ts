export type LmsCourse = {
  id: string;
  programme_id: string;
  title: string;
  description: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type LmsModule = {
  id: string;
  course_id: string;
  title: string;
  description: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type LmsLesson = {
  id: string;
  module_id: string;
  title: string;
  content: string;
  video_url: string | null;
  manual_file_name: string | null;
  manual_storage_path: string | null;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type LmsLessonCompletion = {
  id: string;
  lesson_id: string;
  student_id: string;
  completed_at: string;
};

export type LmsModuleWithLessons = LmsModule & {
  lessons: LmsLesson[];
};

export type LmsCourseWithModules = LmsCourse & {
  modules: LmsModuleWithLessons[];
};

export type LmsCourseProgress = LmsCourse & {
  programme_title: string;
  total_lessons: number;
  completed_lessons: number;
};

export type LmsAdminCourse = LmsCourse & {
  programme?: {
    id: string;
    title: string;
  } | null;
  modules: LmsModuleWithLessons[];
};

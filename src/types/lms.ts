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

export type LmsQuiz = {
  id: string;
  course_id: string;
  title: string;
  pass_mark: number;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type LmsQuizQuestion = {
  id: string;
  quiz_id: string;
  question: string;
  options: string[];
  points: number;
  sort_order: number;
  created_at: string;
};

export type LmsQuizAttempt = {
  id: string;
  quiz_id: string;
  course_id: string;
  student_id: string;
  score: number;
  passed: boolean;
  answers: Record<string, number>;
  submitted_at: string;
};

export type LmsCertificate = {
  id: string;
  student_id: string;
  enrollment_id: string;
  course_id: string;
  programme_id: string;
  certificate_number: string;
  verification_code: string;
  issued_at: string;
  course?: Pick<LmsCourse, 'id' | 'title'> | null;
  programme?: {
    id: string;
    title: string;
  } | null;
  student?: {
    id: string;
    full_name: string | null;
    email: string;
  } | null;
};

export type LmsModuleWithLessons = LmsModule & {
  lessons: LmsLesson[];
};

export type LmsCourseWithModules = LmsCourse & {
  modules: LmsModuleWithLessons[];
  quizzes?: Array<LmsQuiz & { questions?: LmsQuizQuestion[] }>;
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
  quizzes: Array<LmsQuiz & { questions: LmsQuizQuestion[] }>;
};

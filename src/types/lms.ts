export type LmsContentSource = 'admin_authored' | 'nacetem_lms_seed';
export type LmsContentStatus = 'active' | 'temporary';

export type LmsCourse = {
  id: string;
  programme_id: string;
  title: string;
  description: string;
  is_published: boolean;
  sort_order: number;
  created_at: string;
  updated_at: string;
  source?: LmsContentSource;
  content_status?: LmsContentStatus;
  imported_at?: string | null;
  legacy_reference?: string | null;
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
  programme_hero_image_url?: string | null;
  total_lessons: number;
  completed_lessons: number;
  module_count: number;
  last_activity_at: string | null;
};

export type LmsAdminCourse = LmsCourse & {
  programme?: {
    id: string;
    title: string;
    slug?: string;
    hero_image_url?: string | null;
  } | null;
  modules: LmsModuleWithLessons[];
  quizzes: Array<LmsQuiz & { questions: LmsQuizQuestion[] }>;
};

export type LmsRecentActivityItem =
  | { type: 'lesson_completed'; id: string; occurredAt: string; lessonTitle: string }
  | { type: 'quiz_attempt'; id: string; occurredAt: string; quizTitle: string; passed: boolean };

export type LmsAdminOverview = {
  totalCourses: number;
  publishedCourses: number;
  draftCourses: number;
  /** null when the signed-in role's RLS grant cannot read all enrolments (plain admin) */
  activeEnrollments: number | null;
  certificatesIssued: number;
};

export type LmsCourseStudentQuizStatus = {
  quiz_id: string;
  title: string;
  attempted: boolean;
  best_score: number | null;
  passed: boolean;
};

export type LmsCourseStudentProgress = {
  student_id: string;
  full_name: string | null;
  email: string;
  total_lessons: number;
  completed_lessons: number;
  quizzes: LmsCourseStudentQuizStatus[];
  certificate_issued: boolean;
  last_activity_at: string | null;
};

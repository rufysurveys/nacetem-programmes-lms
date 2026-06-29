export type ProgrammeFaq = {
  question: string;
  answer: string;
};

export type ProgrammeCurriculumSection = {
  title: string;
  items: string[];
};

export type Programme = {
  id: string;
  title: string;
  slug: string;
  description: string;
  hero_headline: string;
  hero_subheading: string;
  overview: string;
  positioning: string;
  duration: string;
  study_mode: string;
  application_fee: number;
  tuition_fee: number;
  application_processing_time: string;
  why_choose: string[];
  admission_requirements: string[];
  target_audience: string[];
  learning_outcomes: string[];
  graduation_requirements: string[];
  curriculum_highlights: ProgrammeCurriculumSection[];
  career_opportunities: string[];
  professional_value: string;
  application_process: string[];
  faqs: ProgrammeFaq[];
  hero_image_url: string | null;
  is_published: boolean;
  created_at: string;
  updated_at: string;
};

export type ProgrammeFormValues = {
  title: string;
  slug: string;
  description: string;
  hero_headline: string;
  hero_subheading: string;
  overview: string;
  positioning: string;
  duration: string;
  study_mode: string;
  application_fee: number;
  tuition_fee: number;
  application_processing_time: string;
  why_choose: string[];
  admission_requirements: string[];
  target_audience: string[];
  learning_outcomes: string[];
  graduation_requirements: string[];
  curriculum_highlights: ProgrammeCurriculumSection[];
  career_opportunities: string[];
  professional_value: string;
  application_process: string[];
  faqs: ProgrammeFaq[];
  hero_image_url: string;
  is_published: boolean;
};

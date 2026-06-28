export type ProgrammeFaq = {
  question: string;
  answer: string;
};

export type Programme = {
  id: string;
  title: string;
  slug: string;
  description: string;
  duration: string;
  application_fee: number;
  tuition_fee: number;
  admission_requirements: string[];
  target_audience: string[];
  learning_outcomes: string[];
  career_opportunities: string[];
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
  duration: string;
  application_fee: number;
  tuition_fee: number;
  admission_requirements: string[];
  target_audience: string[];
  learning_outcomes: string[];
  career_opportunities: string[];
  application_process: string[];
  faqs: ProgrammeFaq[];
  hero_image_url: string;
  is_published: boolean;
};

create table public.programmes (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  slug text not null unique,
  description text not null default '',
  duration text not null default '',
  application_fee integer not null default 500000 check (application_fee >= 0),
  tuition_fee integer not null default 0 check (tuition_fee >= 0),
  admission_requirements text[] not null default '{}',
  target_audience text[] not null default '{}',
  learning_outcomes text[] not null default '{}',
  career_opportunities text[] not null default '{}',
  application_process text[] not null default '{}',
  faqs jsonb not null default '[]'::jsonb,
  hero_image_url text,
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.programmes enable row level security;

create trigger programmes_set_updated_at
before update on public.programmes
for each row execute function public.set_updated_at();

create policy "Anyone can read published programmes"
on public.programmes
for select
to anon, authenticated
using (is_published = true);

create policy "Admins can read all programmes"
on public.programmes
for select
to authenticated
using (public.current_user_role() in ('admin', 'super_admin'));

create policy "Admins can create programmes"
on public.programmes
for insert
to authenticated
with check (public.current_user_role() in ('admin', 'super_admin'));

create policy "Admins can update programmes"
on public.programmes
for update
to authenticated
using (public.current_user_role() in ('admin', 'super_admin'))
with check (public.current_user_role() in ('admin', 'super_admin'));

insert into public.programmes (
  title,
  slug,
  description,
  duration,
  application_fee,
  tuition_fee,
  admission_requirements,
  target_audience,
  learning_outcomes,
  career_opportunities,
  application_process,
  faqs,
  hero_image_url,
  is_published
) values
(
  'Postgraduate Diploma in Technology Management',
  'postgraduate-diploma-technology-management',
  'A practical postgraduate diploma for professionals who want to plan, manage, and evaluate technology-driven programmes, policies, and innovation projects.',
  '12 months',
  500000,
  0,
  array[
    'Bachelor degree or HND from a recognized institution',
    'Evidence of prior academic records',
    'Current curriculum vitae',
    'Valid means of identification'
  ],
  array[
    'Early and mid-career professionals',
    'Public sector officers involved in science, technology, and innovation',
    'Managers transitioning into technology-driven roles'
  ],
  array[
    'Apply technology management principles to real organizational challenges',
    'Evaluate innovation systems, policy options, and project outcomes',
    'Prepare professional reports and implementation plans'
  ],
  array[
    'Technology management officer',
    'Innovation programme coordinator',
    'Policy and research analyst',
    'Project manager'
  ],
  array[
    'Create an applicant account',
    'Complete the online application form',
    'Pay the application fee securely',
    'Track admissions review and next steps from the applicant dashboard'
  ],
  '[
    {
      "question": "Is this programme suitable for working professionals?",
      "answer": "Yes. The programme is designed for professionals who need structured technology management training."
    },
    {
      "question": "Is an application fee required?",
      "answer": "Yes. Applicants pay a non-refundable application fee before admissions review."
    }
  ]'::jsonb,
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80',
  true
),
(
  'Professional Masters in Technology Management',
  'professional-masters-technology-management',
  'An advanced professional masters programme focused on strategic technology leadership, innovation governance, commercialization, and organizational transformation.',
  '18 months',
  500000,
  0,
  array[
    'Bachelor degree or equivalent qualification from a recognized institution',
    'Professional work experience is recommended',
    'Academic transcripts or statement of result',
    'Current curriculum vitae'
  ],
  array[
    'Senior professionals and managers',
    'Technology entrepreneurs and innovation leaders',
    'Policy, planning, and research officers'
  ],
  array[
    'Lead technology strategy and innovation management initiatives',
    'Assess technology investment, adoption, and commercialization decisions',
    'Design management responses to emerging technology opportunities'
  ],
  array[
    'Technology strategy manager',
    'Innovation and commercialization lead',
    'Research and development manager',
    'STI policy advisor'
  ],
  array[
    'Create an applicant account',
    'Submit academic and professional details',
    'Pay the application fee securely',
    'Await admissions review and tuition instructions if accepted'
  ],
  '[
    {
      "question": "Who should apply for the professional masters?",
      "answer": "The programme is intended for professionals seeking advanced leadership capacity in technology and innovation management."
    },
    {
      "question": "When does LMS access begin?",
      "answer": "LMS access begins after admission and verified tuition payment."
    }
  ]'::jsonb,
  'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=80',
  true
),
(
  'Professional Master in Nanoscience/Nanotechnology',
  'professional-master-nanoscience-nanotechnology',
  'A specialized professional masters programme introducing nanoscience, nanotechnology applications, research translation, and technology management for emerging materials and systems.',
  '18 months',
  500000,
  0,
  array[
    'Bachelor degree or equivalent qualification in science, engineering, technology, or a related discipline',
    'Academic transcripts or statement of result',
    'Current curriculum vitae',
    'Valid means of identification'
  ],
  array[
    'Scientists and engineers',
    'Researchers and laboratory professionals',
    'Innovation managers working with advanced materials and emerging technologies'
  ],
  array[
    'Explain core nanoscience and nanotechnology concepts',
    'Assess nanotechnology applications across industrial and research contexts',
    'Connect emerging technology research with management and policy decisions'
  ],
  array[
    'Nanotechnology programme specialist',
    'Research and innovation officer',
    'Advanced materials analyst',
    'Technology commercialization associate'
  ],
  array[
    'Create an applicant account',
    'Complete the programme application',
    'Pay the application fee securely',
    'Follow admissions updates from the applicant dashboard'
  ],
  '[
    {
      "question": "Do I need a science background?",
      "answer": "A background in science, engineering, technology, or a related field is recommended."
    },
    {
      "question": "Will the programme include LMS access?",
      "answer": "Yes. Admitted students receive LMS access after verified tuition payment."
    }
  ]'::jsonb,
  'https://images.unsplash.com/photo-1581093458791-9f3c3a9531f4?auto=format&fit=crop&w=1600&q=80',
  true
);

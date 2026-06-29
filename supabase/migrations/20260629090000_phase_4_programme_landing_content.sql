alter table public.programmes
add column if not exists hero_headline text not null default '',
add column if not exists hero_subheading text not null default '',
add column if not exists overview text not null default '',
add column if not exists positioning text not null default '',
add column if not exists study_mode text not null default '',
add column if not exists application_processing_time text not null default 'Applications are processed within 5 to 10 business days after successful application fee payment.',
add column if not exists why_choose text[] not null default '{}',
add column if not exists graduation_requirements text[] not null default '{}',
add column if not exists curriculum_highlights jsonb not null default '[]'::jsonb,
add column if not exists professional_value text not null default '';

update public.programmes
set slug = 'pgd-technology-management'
where slug = 'postgraduate-diploma-technology-management'
  and not exists (
    select 1 from public.programmes existing
    where existing.slug = 'pgd-technology-management'
  );

update public.programmes
set slug = 'professional-master-technology-management',
    title = 'Professional Master in Technology Management'
where slug = 'professional-masters-technology-management'
  and not exists (
    select 1 from public.programmes existing
    where existing.slug = 'professional-master-technology-management'
  );

update public.programmes
set slug = 'professional-mtech-nanoscience-nanotechnology',
    title = 'Professional M.Tech in Nanoscience/Nanotechnology'
where slug = 'professional-master-nanoscience-nanotechnology'
  and not exists (
    select 1 from public.programmes existing
    where existing.slug = 'professional-mtech-nanoscience-nanotechnology'
  );

insert into public.programmes (
  title,
  slug,
  description,
  hero_headline,
  hero_subheading,
  overview,
  positioning,
  duration,
  study_mode,
  application_fee,
  tuition_fee,
  application_processing_time,
  why_choose,
  admission_requirements,
  target_audience,
  learning_outcomes,
  graduation_requirements,
  curriculum_highlights,
  career_opportunities,
  professional_value,
  application_process,
  faqs,
  hero_image_url,
  is_published
) values
(
  'Postgraduate Diploma in Technology Management',
  'pgd-technology-management',
  'An introductory postgraduate programme that builds practical understanding of technology management, innovation, policy, and enterprise development.',
  'Build a Strong Foundation in Technology Management',
  'Develop the knowledge and practical skills needed to understand, manage, and apply science, technology, and innovation for business, public sector, and national development.',
  'The Postgraduate Diploma in Technology Management is an introductory postgraduate programme designed to expose students to the field of technology management. It serves as a foundation for further study in technology innovation, policy, and enterprise studies. The programme helps learners understand the work environment, especially the application of science and technology to solve development challenges.',
  'This programme is suitable for professionals, graduates, scientists, engineers, R&D personnel, government officers, and individuals who want to understand technology management in public and private sector environments.',
  '2 semesters / 12 months minimum',
  'Part-time programme',
  500000,
  0,
  'Applications are processed within 5 to 10 business days after successful application fee payment.',
  array[
    'Foundation for technology leadership',
    'Practical exposure to STI and innovation',
    'Relevant to public and private sector development',
    'Pathway to advanced study in Technology Management',
    'Includes AI, project management, sustainability, research, and quality management'
  ],
  array[
    'Minimum of five O''level credit passes in NECO/WAEC/NABTEB or equivalent',
    'Credits must include English Language, Mathematics, and three relevant subjects',
    'Relevant subjects may include Chemistry, Biology, Physics, Agricultural Science, Economics, Geography, Computer Studies, or Entrepreneurship',
    'NYSC certificate or exemption certificate for Nigerian applicants',
    'Minimum of Third Class Honours degree or minimum Pass in HND'
  ],
  array[
    'Professionals and graduates entering technology management',
    'Scientists, engineers, and R&D personnel',
    'Government officers and public sector development practitioners',
    'Individuals seeking a pathway to advanced Technology Management study'
  ],
  array[
    'Develop critical understanding of how Science, Technology and Innovation can be harnessed for sustainable economic development',
    'Develop technology strategy and connect it with business strategy or national development',
    'Create and implement innovation and technology-based change',
    'Prepare for further study in Technology Management'
  ],
  array[
    'Pass all courses',
    'Complete internship',
    'Complete original long essay/research project',
    'Core credit units: 24',
    'Internship: 2 credit units',
    'Long Essay: 2 credit units'
  ],
  '[
    {
      "title": "First Semester",
      "items": [
        "TMD 601: Principles of Technology Management",
        "TMD 603: Project Management I",
        "TMD 605: Strategic Management of Technology",
        "TMD 607: Entrepreneurship and Innovation Management",
        "TMD 609: Technological Change and Environmental Sustainability",
        "TMD 611: Research Methodology"
      ]
    },
    {
      "title": "Second Semester",
      "items": [
        "TMD 602: Introduction to Artificial Intelligence in Technology Management",
        "TMD 604: Technology Management and Economic Development",
        "TMD 606: Introduction to Science, Technology and Innovation Policy",
        "TMD 608: Project Management II",
        "TMD 610: Total Quality Management",
        "TMD 612: Original Long Essay/Research in Technology Management"
      ]
    }
  ]'::jsonb,
  array[
    'Government agencies',
    'Research institutions',
    'Industrial and innovation units',
    'Project teams and entrepreneurship support organisations',
    'Development-focused organisations'
  ],
  'Graduates can apply technology management knowledge in government agencies, research institutions, industries, innovation units, project teams, entrepreneurship support organisations, and development-focused organisations.',
  array[
    'Review the programme information',
    'Create an applicant account or log in',
    'Complete the application form',
    'Pay the application fee securely',
    'Wait 5 to 10 business days for admissions processing',
    'If accepted, complete enrollment and pay tuition',
    'After verified tuition payment, access the LMS'
  ],
  '[
    {
      "question": "Who can apply?",
      "answer": "Qualified graduates and professionals who meet the programme-specific requirements can apply."
    },
    {
      "question": "Is the application fee refundable?",
      "answer": "The platform should display the approved refund policy from the admin dashboard."
    },
    {
      "question": "How long does admission processing take?",
      "answer": "Applications are processed within 5 to 10 business days after successful application fee payment."
    },
    {
      "question": "When do I get LMS access?",
      "answer": "LMS access is granted only after admission acceptance, enrollment completion, and verified tuition payment."
    },
    {
      "question": "Can I apply online?",
      "answer": "Yes. Applicants should create an account, fill the application form, upload required documents, and pay the application fee online."
    }
  ]'::jsonb,
  'https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=1600&q=80',
  true
),
(
  'Professional Master in Technology Management',
  'professional-master-technology-management',
  'A professional master''s programme for graduates and working professionals who want to lead technology strategy, innovation, policy, research, and organisational transformation.',
  'Lead Innovation, Technology Strategy, and Organisational Transformation',
  'A professional master''s programme designed for graduates and working professionals who want to manage technology, innovation, policy, research, and strategic transformation across public and private sector organisations.',
  'The Professional Master in Technology Management is designed to train graduates and professionals in technology management fundamentals, innovation systems, STI policy, strategic technology management, research methods, entrepreneurship, sustainability, and organisational decision-making.',
  'This programme is suitable for qualified professionals, researchers, scientists, engineers, managers, public sector officers, R&D professionals, policy analysts, entrepreneurs, and individuals who want an academic or professional master''s degree in technology management.',
  '3 semesters / 12 months',
  'Full-time weekend programme',
  500000,
  0,
  'Applications are processed within 5 to 10 business days after successful application fee payment.',
  array[
    'Designed for working professionals and future technology managers',
    'Combines STI policy, strategy, innovation, entrepreneurship, and research',
    'Practical weekend-friendly professional master''s structure',
    'Includes internship and thesis',
    'Supports leadership in government, industry, research, and innovation systems'
  ],
  array[
    'Minimum of five O''level credit passes in NECO/WAEC/NABTEB or equivalent',
    'Credits must include English Language, Mathematics, and three relevant science subjects such as Chemistry, Biology/Agricultural Science, and Physics',
    'NYSC certificate or exemption certificate for Nigerian applicants',
    'Academic transcripts must be received on time',
    'Minimum of Second Class Lower degree or equivalent',
    'Third Class Honours degree with at least three years post-qualification experience may be considered',
    'Recognized PGD with minimum lower credit/CGPA 2.50 in relevant fields plus at least one year post-qualification experience may be considered',
    'Three referees are required, one of whom should be a supervisor or academic referee',
    'Qualifying examination may be required'
  ],
  array[
    'Qualified professionals and managers',
    'Researchers, scientists, and engineers',
    'Public sector officers and STI policy analysts',
    'R&D professionals and entrepreneurs'
  ],
  array[
    'Create knowledge capital to support growth and competitiveness in public and private sectors',
    'Develop critical understanding of how science, technology, and innovation can support sustainable economic development',
    'Develop technology strategy and link it with national development or business strategy',
    'Create and implement innovation and technological change'
  ],
  array[
    'Total credit units: 48',
    'Core courses: 28 credit units',
    'Electives: 12 credit units',
    'Internship/Industrial work experience: 2 credit units',
    'Thesis: 6 credit units',
    'Minimum CGPA: 2.5',
    'Thesis/research project required'
  ],
  '[
    {
      "title": "First Semester",
      "items": [
        "TMM 611: Managing Technology",
        "TMM 612: Science, Technology and Innovation Policy Study",
        "TMM 613: Technology and Sustainable Development",
        "TMM 614: Managerial and Engineering Economics",
        "TMM 615: Industrial Research Methods I",
        "TMM 616: Science, Technology and Modern Technology",
        "Electives: Information System Management, Financial Management for Technology, Marketing of Technology Products, Leadership in Technology Organisation"
      ]
    },
    {
      "title": "Second Semester",
      "items": [
        "TMM 621: Strategic Technology Management",
        "TMM 622: Production and Operations Management",
        "TMM 623: Technological Entrepreneurship",
        "TMM 624: Ethics in Technology Management and Intellectual Property Rights",
        "TMM 625: Industrial Research Methods II",
        "TMM 626: Financial Analysis for Technology Manager",
        "Electives: Managing Cyber Security in Technology, Human Resources Management in Technology, Decision Making in Technology Management"
      ]
    },
    {
      "title": "Third Semester",
      "items": [
        "TMM 617: Internship/Industrial Work Experience",
        "TMM 618: Thesis"
      ]
    }
  ]'::jsonb,
  array[
    'Technology management',
    'STI policy and innovation management',
    'R&D management',
    'Public sector strategy',
    'Technology entrepreneurship and consulting',
    'Research administration and digital transformation roles'
  ],
  'Graduates can work or grow in technology management, STI policy, innovation management, R&D management, public sector strategy, technology entrepreneurship, technology consulting, research administration, and digital transformation roles.',
  array[
    'Review the programme information',
    'Create an applicant account or log in',
    'Complete the application form',
    'Pay the application fee securely',
    'Wait 5 to 10 business days for admissions processing',
    'If accepted, complete enrollment and pay tuition',
    'After verified tuition payment, access the LMS'
  ],
  '[
    {
      "question": "Who can apply?",
      "answer": "Qualified graduates and professionals who meet the programme-specific requirements can apply."
    },
    {
      "question": "How long does admission processing take?",
      "answer": "Applications are processed within 5 to 10 business days after successful application fee payment."
    },
    {
      "question": "When do I get LMS access?",
      "answer": "LMS access is granted only after admission acceptance, enrollment completion, and verified tuition payment."
    },
    {
      "question": "Can programme details change?",
      "answer": "Yes. Programme fees, dates, venues, and requirements should be editable by authorised admin users."
    }
  ]'::jsonb,
  'https://images.unsplash.com/photo-1556761175-b413da4baf72?auto=format&fit=crop&w=1600&q=80',
  true
),
(
  'Professional M.Tech in Nanoscience/Nanotechnology',
  'professional-mtech-nanoscience-nanotechnology',
  'An interdisciplinary professional M.Tech programme focused on nanoscience concepts, applications, innovation, entrepreneurship, research, and advanced materials.',
  'Explore the Future of Nanoscience, Innovation, and Advanced Materials',
  'An interdisciplinary professional M.Tech programme designed to prepare skilled graduates for nanotechnology applications in health, agriculture, energy, materials, manufacturing, environment, and sustainable development.',
  'The Professional M.Tech in Nanoscience/Nanotechnology introduces learners to nanoscience and nanotechnology concepts, methods, tools, and applications. It combines academic excellence with innovation, entrepreneurship, research, and practical development of nanostructured materials and functional nano devices.',
  'This programme is suitable for scientists, engineers, graduates in relevant science and technology fields, researchers, innovators, professionals in agriculture, medicine, materials, energy, environment, manufacturing, and individuals interested in emerging nanotechnology applications.',
  '3 semesters / 18 months minimum',
  'Full-time programme',
  500000,
  0,
  'Applications are processed within 5 to 10 business days after successful application fee payment.',
  array[
    'Interdisciplinary nanoscience and nanotechnology training',
    'Covers health, agriculture, environment, energy, materials, and manufacturing',
    'Includes laboratory practical, internship, and thesis',
    'Supports innovation, entrepreneurship, and sustainable development',
    'Prepares learners for emerging technology opportunities in Africa'
  ],
  array[
    'Minimum of five O''level credit passes in NECO/WAEC/NABTEB or equivalent',
    'Credits must include English Language, Mathematics, and three relevant science subjects such as Chemistry, Biology/Agricultural Science, and Physics',
    'NYSC certificate or exemption certificate for Nigerian applicants',
    'Academic transcripts must be received on time',
    'Minimum of Second Class Lower degree or equivalent',
    'Third Class Honours degree with at least three years post-qualification experience in a relevant field may be considered',
    'Recognized PGD with minimum lower credit/CGPA 2.50 in relevant fields plus at least one year post-qualification experience may be considered',
    'Three referees are required, one of whom should be a supervisor or academic referee',
    'Qualifying examination may be required'
  ],
  array[
    'Scientists and engineers',
    'Graduates in relevant science and technology fields',
    'Researchers and innovators',
    'Professionals in agriculture, medicine, materials, energy, environment, and manufacturing'
  ],
  array[
    'Discuss emerging nanotechnologies through interdisciplinary scientific and engineering knowledge',
    'Build understanding of fundamental physical differences at the nanoscale',
    'Develop appreciation of synthesis, characterization, processing, and manufacturing of nanocomponents and nanosystems',
    'Address expertise gaps in nanoscience and nanotechnology',
    'Support innovation, entrepreneurship, ICT-driven growth, and transformation of Africa''s natural resources'
  ],
  array[
    'Pass all courses, including research project',
    'Total credit units: 48',
    'Core courses: 28 credit units',
    'Electives: 12 credit units',
    'Internship: 2 credit units',
    'Thesis: 6 credit units',
    'Minimum CGPA: 2.5'
  ],
  '[
    {
      "title": "First Semester Core Courses",
      "items": [
        "NST 711: Introduction to Nanoscience and Nanotechnology",
        "NST 712: Surface, Colloids and Interface",
        "NST 713: Synthesis, Characterization and Processing of Nanomaterials",
        "NST 714: Advanced Nano Biomedical Science",
        "NST 715: Nano Ethics",
        "NST 716: Laboratory Practical"
      ]
    },
    {
      "title": "First Semester Elective Options",
      "items": [
        "Nanomedicine/Pharmacy/Life Science: Introduction to Nanomedicine, Nanodrug Modelling, Nano Diagnostics",
        "Physical Science: Environmental Nanoscience, Green Manufacturing Trend, Advanced Nanochemistry, Advanced Nanophysics",
        "Agriculture: Nanotechnology in Food Production, Nanotechnology for Food Diagnostics, Nano Diagnostics",
        "Engineering: Nanotechnology in Energy Conversion and Storage, Mechanical Processing and Properties of Nanomaterials, Basic Nanoelectronics"
      ]
    },
    {
      "title": "Second Semester Core Courses",
      "items": [
        "NST 721: Advanced Nanomaterials for Nanotechnology",
        "NST 722: Product Design and Management Techniques",
        "NST 723: Nano Entrepreneurship",
        "NST 724: Nanobiosensor",
        "NST 725: Seminar"
      ]
    },
    {
      "title": "Second Semester Elective Options",
      "items": [
        "Nanomedicine/Pharmacy/Life Science: Nano Pharmaceuticals, Nanotechnology in Non-Infectious Disease, Nano Vaccine",
        "Physical Science: Green Plastic Manufacturing, Waste Management, Nano Polymer Engineering",
        "Agriculture: Toxicology of Nanomaterials in Food, Foundation of Nanochemistry, Design and Fabrication of Nano-Agric Input",
        "Engineering: Application of Nanotechnology in Energy II, Foundation of Nanochemistry, Composite Materials"
      ]
    },
    {
      "title": "Third Semester",
      "items": [
        "NST 717: Internship/Industrial Work Experience",
        "NST 718: Thesis"
      ]
    }
  ]'::jsonb,
  array[
    'Research institutions and universities',
    'Health innovation',
    'Agriculture and energy',
    'Materials science and environmental technology',
    'Manufacturing and product development',
    'Innovation hubs and policy/research organisations'
  ],
  'Graduates may apply nanotechnology knowledge in research institutions, universities, health innovation, agriculture, energy, materials science, environmental technology, manufacturing, product development, innovation hubs, and policy/research organisations.',
  array[
    'Review the programme information',
    'Create an applicant account or log in',
    'Complete the application form',
    'Pay the application fee securely',
    'Wait 5 to 10 business days for admissions processing',
    'If accepted, complete enrollment and pay tuition',
    'After verified tuition payment, access the LMS'
  ],
  '[
    {
      "question": "Who can apply?",
      "answer": "Qualified graduates and professionals who meet the programme-specific requirements can apply."
    },
    {
      "question": "How long does admission processing take?",
      "answer": "Applications are processed within 5 to 10 business days after successful application fee payment."
    },
    {
      "question": "When do I get LMS access?",
      "answer": "LMS access is granted only after admission acceptance, enrollment completion, and verified tuition payment."
    },
    {
      "question": "Can I apply online?",
      "answer": "Yes. Applicants should create an account, fill the application form, upload required documents, and pay the application fee online."
    }
  ]'::jsonb,
  'https://images.unsplash.com/photo-1581093458791-9f3c3a9531f4?auto=format&fit=crop&w=1600&q=80',
  true
)
on conflict (slug) do update set
  title = excluded.title,
  description = excluded.description,
  hero_headline = excluded.hero_headline,
  hero_subheading = excluded.hero_subheading,
  overview = excluded.overview,
  positioning = excluded.positioning,
  duration = excluded.duration,
  study_mode = excluded.study_mode,
  application_fee = excluded.application_fee,
  application_processing_time = excluded.application_processing_time,
  why_choose = excluded.why_choose,
  admission_requirements = excluded.admission_requirements,
  target_audience = excluded.target_audience,
  learning_outcomes = excluded.learning_outcomes,
  graduation_requirements = excluded.graduation_requirements,
  curriculum_highlights = excluded.curriculum_highlights,
  career_opportunities = excluded.career_opportunities,
  professional_value = excluded.professional_value,
  application_process = excluded.application_process,
  faqs = excluded.faqs,
  hero_image_url = excluded.hero_image_url,
  is_published = excluded.is_published;

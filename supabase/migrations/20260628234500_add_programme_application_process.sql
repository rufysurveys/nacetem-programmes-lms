alter table public.programmes
add column if not exists application_process text[] not null default '{}';

update public.programmes
set application_process = array[
  'Create an applicant account',
  'Complete the online application form',
  'Pay the application fee securely',
  'Track admissions review and next steps from the applicant dashboard'
]
where slug = 'postgraduate-diploma-technology-management'
  and cardinality(application_process) = 0;

update public.programmes
set application_process = array[
  'Create an applicant account',
  'Submit academic and professional details',
  'Pay the application fee securely',
  'Await admissions review and tuition instructions if accepted'
]
where slug = 'professional-masters-technology-management'
  and cardinality(application_process) = 0;

update public.programmes
set application_process = array[
  'Create an applicant account',
  'Complete the programme application',
  'Pay the application fee securely',
  'Follow admissions updates from the applicant dashboard'
]
where slug = 'professional-master-nanoscience-nanotechnology'
  and cardinality(application_process) = 0;

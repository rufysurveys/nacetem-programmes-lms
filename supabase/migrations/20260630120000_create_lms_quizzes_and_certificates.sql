create table public.lms_quizzes (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.lms_courses(id) on delete cascade,
  title text not null,
  pass_mark integer not null default 70 check (pass_mark >= 0 and pass_mark <= 100),
  is_published boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lms_quiz_questions (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.lms_quizzes(id) on delete cascade,
  question text not null,
  options jsonb not null default '[]'::jsonb,
  points integer not null default 1 check (points > 0),
  sort_order integer not null default 0,
  created_at timestamptz not null default now()
);

create table public.lms_quiz_answer_keys (
  question_id uuid primary key references public.lms_quiz_questions(id) on delete cascade,
  correct_option_index integer not null check (correct_option_index >= 0)
);

create table public.lms_quiz_attempts (
  id uuid primary key default gen_random_uuid(),
  quiz_id uuid not null references public.lms_quizzes(id) on delete cascade,
  course_id uuid not null references public.lms_courses(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  score integer not null check (score >= 0 and score <= 100),
  passed boolean not null default false,
  answers jsonb not null default '{}'::jsonb,
  submitted_at timestamptz not null default now()
);

create table public.lms_certificates (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles(id) on delete cascade,
  enrollment_id uuid not null references public.enrollments(id) on delete cascade,
  course_id uuid not null references public.lms_courses(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete restrict,
  certificate_number text not null unique,
  verification_code text not null unique,
  issued_at timestamptz not null default now(),
  unique (student_id, course_id)
);

create trigger lms_quizzes_set_updated_at
before update on public.lms_quizzes
for each row execute function public.set_updated_at();

alter table public.lms_quizzes enable row level security;
alter table public.lms_quiz_questions enable row level security;
alter table public.lms_quiz_answer_keys enable row level security;
alter table public.lms_quiz_attempts enable row level security;
alter table public.lms_certificates enable row level security;

create policy "Admins can manage quizzes"
on public.lms_quizzes
for all
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'))
with check (public.current_user_role()::text in ('admin', 'super_admin'));

create policy "Students can read enrolled quizzes"
on public.lms_quizzes
for select
to authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.lms_courses course
    join public.enrollments enrollment on enrollment.programme_id = course.programme_id
    where course.id = lms_quizzes.course_id
      and course.is_published = true
      and enrollment.applicant_id = auth.uid()
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
  )
);

create policy "Admins can manage quiz questions"
on public.lms_quiz_questions
for all
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'))
with check (public.current_user_role()::text in ('admin', 'super_admin'));

create policy "Students can read enrolled quiz questions"
on public.lms_quiz_questions
for select
to authenticated
using (
  exists (
    select 1
    from public.lms_quizzes quiz
    join public.lms_courses course on course.id = quiz.course_id
    join public.enrollments enrollment on enrollment.programme_id = course.programme_id
    where quiz.id = lms_quiz_questions.quiz_id
      and quiz.is_published = true
      and course.is_published = true
      and enrollment.applicant_id = auth.uid()
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
  )
);

create policy "Admins can manage quiz answer keys"
on public.lms_quiz_answer_keys
for all
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'))
with check (public.current_user_role()::text in ('admin', 'super_admin'));

create policy "Students can read own quiz attempts"
on public.lms_quiz_attempts
for select
to authenticated
using (student_id = auth.uid());

create policy "Admins can read quiz attempts"
on public.lms_quiz_attempts
for select
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'));

create policy "Students can read own certificates"
on public.lms_certificates
for select
to authenticated
using (student_id = auth.uid());

create policy "Admins can read certificates"
on public.lms_certificates
for select
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'));

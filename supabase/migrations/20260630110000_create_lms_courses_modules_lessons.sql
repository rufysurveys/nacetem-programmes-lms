create table public.lms_courses (
  id uuid primary key default gen_random_uuid(),
  programme_id uuid not null references public.programmes(id) on delete cascade,
  title text not null,
  description text not null default '',
  is_published boolean not null default false,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lms_modules (
  id uuid primary key default gen_random_uuid(),
  course_id uuid not null references public.lms_courses(id) on delete cascade,
  title text not null,
  description text not null default '',
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lms_lessons (
  id uuid primary key default gen_random_uuid(),
  module_id uuid not null references public.lms_modules(id) on delete cascade,
  title text not null,
  content text not null default '',
  video_url text,
  manual_file_name text,
  manual_storage_path text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.lesson_completions (
  id uuid primary key default gen_random_uuid(),
  lesson_id uuid not null references public.lms_lessons(id) on delete cascade,
  student_id uuid not null references public.profiles(id) on delete cascade,
  completed_at timestamptz not null default now(),
  unique (lesson_id, student_id)
);

create trigger lms_courses_set_updated_at
before update on public.lms_courses
for each row execute function public.set_updated_at();

create trigger lms_modules_set_updated_at
before update on public.lms_modules
for each row execute function public.set_updated_at();

create trigger lms_lessons_set_updated_at
before update on public.lms_lessons
for each row execute function public.set_updated_at();

alter table public.lms_courses enable row level security;
alter table public.lms_modules enable row level security;
alter table public.lms_lessons enable row level security;
alter table public.lesson_completions enable row level security;

create policy "Admins can manage LMS courses"
on public.lms_courses
for all
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'))
with check (public.current_user_role()::text in ('admin', 'super_admin'));

create policy "Students can read enrolled programme courses"
on public.lms_courses
for select
to authenticated
using (
  is_published = true
  and exists (
    select 1
    from public.enrollments enrollment
    where enrollment.applicant_id = auth.uid()
      and enrollment.programme_id = lms_courses.programme_id
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
  )
);

create policy "Admins can manage LMS modules"
on public.lms_modules
for all
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'))
with check (public.current_user_role()::text in ('admin', 'super_admin'));

create policy "Students can read enrolled course modules"
on public.lms_modules
for select
to authenticated
using (
  exists (
    select 1
    from public.lms_courses course
    join public.enrollments enrollment on enrollment.programme_id = course.programme_id
    where course.id = lms_modules.course_id
      and course.is_published = true
      and enrollment.applicant_id = auth.uid()
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
  )
);

create policy "Admins can manage LMS lessons"
on public.lms_lessons
for all
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'))
with check (public.current_user_role()::text in ('admin', 'super_admin'));

create policy "Students can read enrolled course lessons"
on public.lms_lessons
for select
to authenticated
using (
  exists (
    select 1
    from public.lms_modules module
    join public.lms_courses course on course.id = module.course_id
    join public.enrollments enrollment on enrollment.programme_id = course.programme_id
    where module.id = lms_lessons.module_id
      and course.is_published = true
      and enrollment.applicant_id = auth.uid()
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
  )
);

create policy "Students can read own lesson completions"
on public.lesson_completions
for select
to authenticated
using (student_id = auth.uid());

create policy "Students can create own lesson completions"
on public.lesson_completions
for insert
to authenticated
with check (
  student_id = auth.uid()
  and exists (
    select 1
    from public.lms_lessons lesson
    join public.lms_modules module on module.id = lesson.module_id
    join public.lms_courses course on course.id = module.course_id
    join public.enrollments enrollment on enrollment.programme_id = course.programme_id
    where lesson.id = lesson_id
      and course.is_published = true
      and enrollment.applicant_id = auth.uid()
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
  )
);

create policy "Admins can read lesson completions"
on public.lesson_completions
for select
to authenticated
using (public.current_user_role()::text in ('admin', 'super_admin'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'lms-materials',
  'lms-materials',
  false,
  52428800,
  array[
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'application/vnd.ms-powerpoint',
    'application/vnd.openxmlformats-officedocument.presentationml.presentation',
    'video/mp4',
    'image/jpeg',
    'image/png'
  ]
)
on conflict (id) do nothing;

create policy "Admins can upload LMS materials"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'lms-materials'
  and public.current_user_role()::text in ('admin', 'super_admin')
);

create policy "Admins can update LMS materials"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'lms-materials'
  and public.current_user_role()::text in ('admin', 'super_admin')
)
with check (
  bucket_id = 'lms-materials'
  and public.current_user_role()::text in ('admin', 'super_admin')
);

create policy "Admins can read LMS materials"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'lms-materials'
  and public.current_user_role()::text in ('admin', 'super_admin')
);

create policy "Students can read enrolled LMS materials"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'lms-materials'
  and exists (
    select 1
    from public.enrollments enrollment
    where enrollment.applicant_id = auth.uid()
      and enrollment.programme_id::text = split_part(name, '/', 1)
      and enrollment.status = 'active'
      and enrollment.lms_access_granted = true
  )
);

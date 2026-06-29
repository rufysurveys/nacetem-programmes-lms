create type public.application_status as enum (
  'draft',
  'submitted',
  'under_review',
  'accepted',
  'rejected'
);

create type public.application_payment_status as enum (
  'unpaid',
  'pending',
  'paid',
  'failed'
);

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete restrict,
  programme_slug text not null,
  programme_title text not null,
  application_fee integer not null default 500000 check (application_fee >= 0),
  status public.application_status not null default 'draft',
  payment_status public.application_payment_status not null default 'unpaid',
  payment_reference text unique,
  form_data jsonb not null default '{}'::jsonb,
  submitted_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (applicant_id, programme_id)
);

create table public.application_documents (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  document_type text not null,
  file_name text not null,
  storage_path text not null unique,
  created_at timestamptz not null default now(),
  unique (application_id, document_type)
);

create table public.application_payments (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  amount integer not null check (amount >= 0),
  currency text not null default 'NGN',
  reference text not null unique,
  status public.application_payment_status not null default 'pending',
  authorization_url text,
  access_code text,
  provider_response jsonb,
  verified_at timestamptz,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create trigger applications_set_updated_at
before update on public.applications
for each row execute function public.set_updated_at();

create trigger application_payments_set_updated_at
before update on public.application_payments
for each row execute function public.set_updated_at();

alter table public.applications enable row level security;
alter table public.application_documents enable row level security;
alter table public.application_payments enable row level security;

create policy "Applicants can read own applications"
on public.applications
for select
to authenticated
using (auth.uid() = applicant_id);

create policy "Applicants can create own draft applications"
on public.applications
for insert
to authenticated
with check (
  auth.uid() = applicant_id
  and status = 'draft'
  and payment_status = 'unpaid'
);

create policy "Applicants can update own draft applications"
on public.applications
for update
to authenticated
using (auth.uid() = applicant_id and status = 'draft')
with check (
  auth.uid() = applicant_id
  and status = 'draft'
  and payment_status in ('unpaid', 'pending')
);

create policy "Admins can read all applications"
on public.applications
for select
to authenticated
using (public.current_user_role() in ('admin', 'super_admin'));

create policy "Admins can update applications"
on public.applications
for update
to authenticated
using (public.current_user_role() in ('admin', 'super_admin'))
with check (public.current_user_role() in ('admin', 'super_admin'));

create policy "Applicants can read own application documents"
on public.application_documents
for select
to authenticated
using (auth.uid() = applicant_id);

create policy "Applicants can create own application documents"
on public.application_documents
for insert
to authenticated
with check (
  auth.uid() = applicant_id
  and exists (
    select 1
    from public.applications application
    where application.id = application_id
      and application.applicant_id = auth.uid()
      and application.status = 'draft'
  )
);

create policy "Applicants can update own application documents"
on public.application_documents
for update
to authenticated
using (
  auth.uid() = applicant_id
  and exists (
    select 1
    from public.applications application
    where application.id = application_id
      and application.applicant_id = auth.uid()
      and application.status = 'draft'
  )
)
with check (auth.uid() = applicant_id);

create policy "Admins can read all application documents"
on public.application_documents
for select
to authenticated
using (public.current_user_role() in ('admin', 'super_admin'));

create policy "Applicants can read own application payments"
on public.application_payments
for select
to authenticated
using (auth.uid() = applicant_id);

create policy "Admins can read all application payments"
on public.application_payments
for select
to authenticated
using (public.current_user_role() in ('admin', 'super_admin'));

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'application-documents',
  'application-documents',
  false,
  10485760,
  array[
    'application/pdf',
    'image/jpeg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ]
)
on conflict (id) do nothing;

create policy "Applicants can upload own application documents"
on storage.objects
for insert
to authenticated
with check (
  bucket_id = 'application-documents'
  and split_part(name, '/', 1) = auth.uid()::text
);

create policy "Applicants can read own application document files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'application-documents'
  and split_part(name, '/', 1) = auth.uid()::text
);

create policy "Applicants can replace own application document files"
on storage.objects
for update
to authenticated
using (
  bucket_id = 'application-documents'
  and split_part(name, '/', 1) = auth.uid()::text
)
with check (
  bucket_id = 'application-documents'
  and split_part(name, '/', 1) = auth.uid()::text
);

create policy "Admins can read all application document files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'application-documents'
  and public.current_user_role() in ('admin', 'super_admin')
);

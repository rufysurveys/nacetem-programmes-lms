alter type public.user_role add value if not exists 'finance_officer';

create type public.enrollment_status as enum (
  'active',
  'suspended',
  'completed'
);

create table public.enrollments (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null unique references public.applications(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete restrict,
  programme_slug text not null,
  programme_title text not null,
  status public.enrollment_status not null default 'active',
  lms_access_granted boolean not null default true,
  enrolled_at timestamptz not null default now(),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (applicant_id, programme_id)
);

create table public.tuition_payments (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  applicant_id uuid not null references public.profiles(id) on delete cascade,
  programme_id uuid not null references public.programmes(id) on delete restrict,
  programme_slug text not null,
  programme_title text not null,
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

create trigger enrollments_set_updated_at
before update on public.enrollments
for each row execute function public.set_updated_at();

create trigger tuition_payments_set_updated_at
before update on public.tuition_payments
for each row execute function public.set_updated_at();

alter table public.enrollments enable row level security;
alter table public.tuition_payments enable row level security;

create or replace function public.is_finance_reviewer()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.current_user_role()::text in ('super_admin', 'finance_officer')
$$;

create policy "Students can read own enrollments"
on public.enrollments
for select
to authenticated
using (auth.uid() = applicant_id);

create policy "Finance reviewers can read all enrollments"
on public.enrollments
for select
to authenticated
using (public.is_finance_reviewer());

create policy "Applicants can read own tuition payments"
on public.tuition_payments
for select
to authenticated
using (auth.uid() = applicant_id);

create policy "Finance reviewers can read all tuition payments"
on public.tuition_payments
for select
to authenticated
using (public.is_finance_reviewer());

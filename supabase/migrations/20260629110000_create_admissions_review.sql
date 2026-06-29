alter type public.user_role add value if not exists 'admissions_officer';

alter type public.application_status add value if not exists 'correction_requested';
alter type public.application_status add value if not exists 'on_hold';

create table public.application_review_notes (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  reviewer_id uuid not null references public.profiles(id) on delete restrict,
  note text not null,
  created_at timestamptz not null default now()
);

create table public.application_audit_logs (
  id uuid primary key default gen_random_uuid(),
  application_id uuid not null references public.applications(id) on delete cascade,
  actor_id uuid references public.profiles(id) on delete set null,
  previous_status public.application_status,
  new_status public.application_status not null,
  note text,
  created_at timestamptz not null default now()
);

alter table public.application_review_notes enable row level security;
alter table public.application_audit_logs enable row level security;

create or replace function public.is_admissions_reviewer()
returns boolean
language sql
security definer
set search_path = public
stable
as $$
  select public.current_user_role()::text in ('super_admin', 'admissions_officer')
$$;

drop policy if exists "Admins can read all applications" on public.applications;
drop policy if exists "Admins can update applications" on public.applications;
drop policy if exists "Admins can read all application documents" on public.application_documents;
drop policy if exists "Admins can read all application payments" on public.application_payments;
drop policy if exists "Admins can read all application document files" on storage.objects;

create policy "Admissions reviewers can read submitted applications"
on public.applications
for select
to authenticated
using (public.is_admissions_reviewer() and status <> 'draft');

create policy "Admissions reviewers can update submitted applications"
on public.applications
for update
to authenticated
using (public.is_admissions_reviewer() and status <> 'draft')
with check (
  public.is_admissions_reviewer()
  and status::text in ('submitted', 'under_review', 'accepted', 'rejected', 'correction_requested', 'on_hold')
);

create policy "Admissions reviewers can read submitted application documents"
on public.application_documents
for select
to authenticated
using (
  public.is_admissions_reviewer()
  and exists (
    select 1
    from public.applications application
    where application.id = application_id
      and application.status <> 'draft'
  )
);

create policy "Admissions reviewers can read application payments"
on public.application_payments
for select
to authenticated
using (
  public.is_admissions_reviewer()
  and exists (
    select 1
    from public.applications application
    where application.id = application_id
      and application.status <> 'draft'
  )
);

create policy "Admissions reviewers can read review notes"
on public.application_review_notes
for select
to authenticated
using (public.is_admissions_reviewer());

create policy "Admissions reviewers can add review notes"
on public.application_review_notes
for insert
to authenticated
with check (public.is_admissions_reviewer() and reviewer_id = auth.uid());

create policy "Admissions reviewers can read audit logs"
on public.application_audit_logs
for select
to authenticated
using (public.is_admissions_reviewer());

create policy "Admissions reviewers can read submitted application document files"
on storage.objects
for select
to authenticated
using (
  bucket_id = 'application-documents'
  and public.is_admissions_reviewer()
);

create or replace function public.log_application_status_change()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  if old.status is distinct from new.status then
    insert into public.application_audit_logs (
      application_id,
      actor_id,
      previous_status,
      new_status
    )
    values (
      new.id,
      auth.uid(),
      old.status,
      new.status
    );
  end if;

  return new;
end;
$$;

drop trigger if exists applications_log_status_change on public.applications;
create trigger applications_log_status_change
after update of status on public.applications
for each row execute function public.log_application_status_change();

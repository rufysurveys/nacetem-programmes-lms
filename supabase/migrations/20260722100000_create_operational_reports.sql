-- Aggregate-only operational reports for authorized staff roles.
-- All period metrics use [p_from, p_to): inclusive start, exclusive end.

create index if not exists applications_programme_submitted_idx
on public.applications (programme_id, submitted_at)
where submitted_at is not null;

create index if not exists application_payments_verified_idx
on public.application_payments (verified_at, application_id)
where status = 'paid';

create index if not exists tuition_payments_programme_verified_idx
on public.tuition_payments (programme_id, verified_at)
where status = 'paid';

create index if not exists lms_courses_programme_idx
on public.lms_courses (programme_id);

create index if not exists lesson_completions_completed_idx
on public.lesson_completions (completed_at, lesson_id);

create index if not exists lms_certificates_programme_issued_idx
on public.lms_certificates (programme_id, issued_at);

create or replace function public.get_operational_reports(
  p_from timestamptz,
  p_to timestamptz,
  p_programme_id uuid default null
)
returns table (
  programme_id uuid,
  programme_title text,
  applications_submitted bigint,
  applications_under_review bigint,
  applications_accepted bigint,
  applications_rejected bigint,
  application_fees_paid_count bigint,
  application_fees_paid_amount bigint,
  new_enrollments bigint,
  active_enrollments bigint,
  tuition_paid_count bigint,
  tuition_paid_amount bigint,
  published_courses bigint,
  lesson_completions bigint,
  certificates_issued bigint
)
language plpgsql
security definer
set search_path = ''
stable
as $$
declare
  v_caller_id uuid := auth.uid();
  v_role text := coalesce(public.current_user_role()::text, '');
  v_can_admissions boolean;
  v_can_finance boolean;
  v_can_lms boolean;
begin
  if v_caller_id is null then
    raise exception 'You must be signed in to view reports.' using errcode = '42501';
  end if;

  if v_role not in ('admin', 'super_admin', 'admissions_officer', 'finance_officer') then
    raise exception 'You are not authorized to view operational reports.' using errcode = '42501';
  end if;

  if p_from is null or p_to is null or p_from >= p_to then
    raise exception 'The report date range is invalid.' using errcode = '22023';
  end if;

  if p_to - p_from > interval '366 days' then
    raise exception 'The report date range cannot exceed 366 days.' using errcode = '22023';
  end if;

  if p_to > now() + interval '36 hours' then
    raise exception 'The report end date is too far in the future.' using errcode = '22023';
  end if;

  if p_programme_id is not null
    and not exists (select 1 from public.programmes programme where programme.id = p_programme_id)
  then
    raise exception 'Programme not found.' using errcode = '22023';
  end if;

  v_can_admissions := v_role in ('admin', 'super_admin', 'admissions_officer');
  v_can_finance := v_role in ('admin', 'super_admin', 'finance_officer');
  v_can_lms := v_role in ('admin', 'super_admin');

  return query
  with programme_scope as (
    select programme.id, programme.title
    from public.programmes programme
    where p_programme_id is null or programme.id = p_programme_id
  ),
  application_summary as (
    select
      application.programme_id,
      count(*) as submitted,
      count(*) filter (where application.status = 'under_review') as under_review,
      count(*) filter (where application.status = 'accepted') as accepted,
      count(*) filter (where application.status = 'rejected') as rejected
    from public.applications application
    where application.status <> 'draft'
      and application.submitted_at >= p_from
      and application.submitted_at < p_to
      and (p_programme_id is null or application.programme_id = p_programme_id)
    group by application.programme_id
  ),
  application_fee_summary as (
    select
      application.programme_id,
      count(*) as paid_count,
      coalesce(sum(payment.amount), 0)::bigint as paid_amount
    from public.application_payments payment
    join public.applications application on application.id = payment.application_id
    where payment.status = 'paid'
      and payment.verified_at >= p_from
      and payment.verified_at < p_to
      and (p_programme_id is null or application.programme_id = p_programme_id)
    group by application.programme_id
  ),
  new_enrollment_summary as (
    select enrollment.programme_id, count(*) as enrolled
    from public.enrollments enrollment
    where enrollment.enrolled_at >= p_from
      and enrollment.enrolled_at < p_to
      and (p_programme_id is null or enrollment.programme_id = p_programme_id)
    group by enrollment.programme_id
  ),
  active_enrollment_summary as (
    select enrollment.programme_id, count(*) as active
    from public.enrollments enrollment
    where enrollment.status = 'active'
      and enrollment.lms_access_granted = true
      and (p_programme_id is null or enrollment.programme_id = p_programme_id)
    group by enrollment.programme_id
  ),
  tuition_summary as (
    select
      payment.programme_id,
      count(*) as paid_count,
      coalesce(sum(payment.amount), 0)::bigint as paid_amount
    from public.tuition_payments payment
    where payment.status = 'paid'
      and payment.verified_at >= p_from
      and payment.verified_at < p_to
      and (p_programme_id is null or payment.programme_id = p_programme_id)
    group by payment.programme_id
  ),
  course_summary as (
    select course.programme_id, count(*) as published
    from public.lms_courses course
    where course.is_published = true
      and (p_programme_id is null or course.programme_id = p_programme_id)
    group by course.programme_id
  ),
  lesson_summary as (
    select course.programme_id, count(*) as completed
    from public.lesson_completions completion
    join public.lms_lessons lesson on lesson.id = completion.lesson_id
    join public.lms_modules module on module.id = lesson.module_id
    join public.lms_courses course on course.id = module.course_id
    where completion.completed_at >= p_from
      and completion.completed_at < p_to
      and (p_programme_id is null or course.programme_id = p_programme_id)
    group by course.programme_id
  ),
  certificate_summary as (
    select certificate.programme_id, count(*) as issued
    from public.lms_certificates certificate
    where certificate.issued_at >= p_from
      and certificate.issued_at < p_to
      and (p_programme_id is null or certificate.programme_id = p_programme_id)
    group by certificate.programme_id
  )
  select
    scope.id,
    scope.title,
    case when v_can_admissions then coalesce(application.submitted, 0)::bigint end,
    case when v_can_admissions then coalesce(application.under_review, 0)::bigint end,
    case when v_can_admissions then coalesce(application.accepted, 0)::bigint end,
    case when v_can_admissions then coalesce(application.rejected, 0)::bigint end,
    case when v_can_admissions then coalesce(application_fee.paid_count, 0)::bigint end,
    case when v_can_admissions then coalesce(application_fee.paid_amount, 0)::bigint end,
    case when v_can_finance then coalesce(new_enrollment.enrolled, 0)::bigint end,
    case when v_can_finance then coalesce(active_enrollment.active, 0)::bigint end,
    case when v_can_finance then coalesce(tuition.paid_count, 0)::bigint end,
    case when v_can_finance then coalesce(tuition.paid_amount, 0)::bigint end,
    case when v_can_lms then coalesce(course.published, 0)::bigint end,
    case when v_can_lms then coalesce(lesson.completed, 0)::bigint end,
    case when v_can_lms then coalesce(certificate.issued, 0)::bigint end
  from programme_scope scope
  left join application_summary application on application.programme_id = scope.id
  left join application_fee_summary application_fee on application_fee.programme_id = scope.id
  left join new_enrollment_summary new_enrollment on new_enrollment.programme_id = scope.id
  left join active_enrollment_summary active_enrollment on active_enrollment.programme_id = scope.id
  left join tuition_summary tuition on tuition.programme_id = scope.id
  left join course_summary course on course.programme_id = scope.id
  left join lesson_summary lesson on lesson.programme_id = scope.id
  left join certificate_summary certificate on certificate.programme_id = scope.id
  order by scope.title, scope.id;
end;
$$;

revoke all on function public.get_operational_reports(timestamptz, timestamptz, uuid) from public;
revoke all on function public.get_operational_reports(timestamptz, timestamptz, uuid) from anon;
grant execute on function public.get_operational_reports(timestamptz, timestamptz, uuid) to authenticated;

comment on function public.get_operational_reports(timestamptz, timestamptz, uuid) is
  'Returns aggregate-only, role-shaped operational report rows for a bounded period.';

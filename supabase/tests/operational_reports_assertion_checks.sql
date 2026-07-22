-- Assertion-based Reports verification.
-- NON-PRODUCTION ONLY. Run as one SQL Editor action after the Reports
-- migration. Temporary role changes and all other test state are rolled back.

begin;

create temporary table reports_test_context (
  admin_id uuid not null,
  student_id uuid not null,
  instructor_id uuid not null,
  programme_id uuid not null,
  period_from timestamptz not null,
  period_to timestamptz not null,
  expected_submitted bigint not null,
  expected_tuition_amount bigint not null
) on commit drop;

insert into reports_test_context
select
  administrator.id,
  student.id,
  instructor.id,
  programme.id,
  date_trunc('day', now()) - interval '365 days',
  date_trunc('day', now()) + interval '1 day',
  (
    select count(*) from public.applications application
    where application.status <> 'draft'
      and application.submitted_at >= date_trunc('day', now()) - interval '365 days'
      and application.submitted_at < date_trunc('day', now()) + interval '1 day'
  ),
  (
    select coalesce(sum(payment.amount), 0) from public.tuition_payments payment
    where payment.status = 'paid'
      and payment.verified_at >= date_trunc('day', now()) - interval '365 days'
      and payment.verified_at < date_trunc('day', now()) + interval '1 day'
  )
from lateral (
  select profile.id
  from public.profiles profile
  where profile.role in ('admin', 'super_admin')
  order by profile.role, profile.id
  limit 1
) administrator
cross join lateral (
  select profile.id
  from public.profiles profile
  where profile.role = 'student'
  order by profile.id
  limit 1
) student
cross join lateral (
  select profile.id
  from public.profiles profile
  where profile.role = 'instructor'
  order by profile.id
  limit 1
) instructor
cross join lateral (
  select item.id
  from public.programmes item
  order by item.id
  limit 1
) programme;

grant select on reports_test_context to authenticated;

create function pg_temp.assert_true(p_condition boolean, p_failure_message text)
returns void language plpgsql as $$
begin
  if p_condition is distinct from true then
    raise exception 'ASSERTION FAILED: %', p_failure_message;
  end if;
end;
$$;

do $$
declare temporary_schema name;
begin
  select namespace.nspname into temporary_schema
  from pg_namespace namespace where namespace.oid = pg_my_temp_schema();
  execute format('grant usage on schema %I to authenticated', temporary_schema);
end;
$$;

grant execute on function pg_temp.assert_true(boolean, text) to authenticated;

select pg_temp.assert_true(
  (select count(*) from reports_test_context) = 1,
  'staging prerequisites missing: require admin/super_admin, student, instructor, and programme'
);

-- 1. Security metadata and grants.
select pg_temp.assert_true(
  exists (
    select 1 from pg_proc procedure
    join pg_namespace namespace on namespace.oid = procedure.pronamespace
    where namespace.nspname = 'public'
      and procedure.proname = 'get_operational_reports'
      and procedure.prosecdef = true
      and procedure.provolatile = 's'
      and array_to_string(procedure.proconfig, ',') in ('search_path=', 'search_path=""')
  )
  and has_function_privilege('authenticated', 'public.get_operational_reports(timestamptz,timestamptz,uuid)', 'EXECUTE')
  and not has_function_privilege('anon', 'public.get_operational_reports(timestamptz,timestamptz,uuid)', 'EXECUTE'),
  'Reports RPC metadata or execute grants are unsafe'
);

-- 2. Invalid and overlong ranges are rejected.
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select admin_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
do $$
declare rejected integer := 0;
begin
  begin
    perform public.get_operational_reports(now(), now(), null);
  exception when sqlstate '22023' then rejected := rejected + 1;
  end;
  begin
    perform public.get_operational_reports(now() - interval '367 days', now(), null);
  exception when sqlstate '22023' then rejected := rejected + 1;
  end;
  begin
    perform public.get_operational_reports(now(), now() + interval '3 days', null);
  exception when sqlstate '22023' then rejected := rejected + 1;
  end;
  perform pg_temp.assert_true(rejected = 3, 'one or more invalid ranges were accepted');
end;
$$;
reset role;

-- 3. Admin sees every metric and source totals match for the test period.
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select admin_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
select pg_temp.assert_true(
  not exists (
    select 1 from public.get_operational_reports(
      (select period_from from reports_test_context),
      (select period_to from reports_test_context),
      null
    ) report
    where report.applications_submitted is null
       or report.application_fees_paid_amount is null
       or report.active_enrollments is null
       or report.tuition_paid_amount is null
       or report.published_courses is null
       or report.lesson_completions is null
       or report.certificates_issued is null
  ),
  'admin received suppressed report fields'
);
select pg_temp.assert_true(
  (select coalesce(sum(report.applications_submitted), 0)
   from public.get_operational_reports(
     (select period_from from reports_test_context),
     (select period_to from reports_test_context), null
   ) report)
  =
  (select expected_submitted from reports_test_context),
  'admin submitted-application total did not match source data'
);
select pg_temp.assert_true(
  (select coalesce(sum(report.tuition_paid_amount), 0)
   from public.get_operational_reports(
     (select period_from from reports_test_context),
     (select period_to from reports_test_context), null
   ) report)
  =
  (select expected_tuition_amount from reports_test_context),
  'admin verified-tuition total did not match source data'
);
reset role;

-- 4. Student is denied before that profile is reused for staff-shape tests.
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select student_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
do $$
begin
  begin
    perform public.get_operational_reports(now() - interval '1 day', now(), null);
    raise exception 'ASSERTION FAILED: student unexpectedly received reports';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: student unexpectedly received reports' then raise; end if;
    if sqlstate <> '42501' then
      raise exception 'ASSERTION FAILED: expected student SQLSTATE 42501, got %', sqlstate;
    end if;
  end;
end;
$$;
reset role;

-- 5. Instructor is denied.
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select instructor_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
do $$
begin
  begin
    perform public.get_operational_reports(now() - interval '1 day', now(), null);
    raise exception 'ASSERTION FAILED: instructor unexpectedly received institution reports';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: instructor unexpectedly received institution reports' then raise; end if;
    if sqlstate <> '42501' then
      raise exception 'ASSERTION FAILED: expected instructor SQLSTATE 42501, got %', sqlstate;
    end if;
  end;
end;
$$;
reset role;

-- 6. Admissions role receives only admissions/application-fee fields.
update public.profiles set role = 'admissions_officer'
where id = (select student_id from reports_test_context);
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select student_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
select pg_temp.assert_true(
  not exists (
    select 1 from public.get_operational_reports(
      (select period_from from reports_test_context),
      (select period_to from reports_test_context), null
    ) report
    where report.applications_submitted is null
       or report.application_fees_paid_amount is null
       or report.new_enrollments is not null
       or report.tuition_paid_amount is not null
       or report.published_courses is not null
  ),
  'admissions report fields were missing or exceeded role scope'
);
reset role;

-- 7. Finance role receives only enrolment/tuition fields.
update public.profiles set role = 'finance_officer'
where id = (select student_id from reports_test_context);
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select student_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
select pg_temp.assert_true(
  not exists (
    select 1 from public.get_operational_reports(
      (select period_from from reports_test_context),
      (select period_to from reports_test_context), null
    ) report
    where report.new_enrollments is null
       or report.active_enrollments is null
       or report.tuition_paid_amount is null
       or report.applications_submitted is not null
       or report.application_fees_paid_amount is not null
       or report.published_courses is not null
  ),
  'finance report fields were missing or exceeded role scope'
);
reset role;

-- 8. Programme filter returns exactly the requested programme.
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select admin_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
select pg_temp.assert_true(
  (select count(*) from public.get_operational_reports(
    (select period_from from reports_test_context),
    (select period_to from reports_test_context),
    (select programme_id from reports_test_context)
  )) = 1
  and
  (select bool_and(report.programme_id = (select programme_id from reports_test_context))
   from public.get_operational_reports(
    (select period_from from reports_test_context),
    (select period_to from reports_test_context),
    (select programme_id from reports_test_context)
   ) report),
  'programme filter returned an incorrect scope'
);
reset role;

-- 9. Every programme remains represented even when authorized period metrics are zero.
set local role authenticated;
select set_config('request.jwt.claims', json_build_object(
  'sub', (select admin_id from reports_test_context)::text,
  'role', 'authenticated'
)::text, true);
select pg_temp.assert_true(
  (select count(*) from public.get_operational_reports(
    date_trunc('day', now()) + interval '1 hour',
    date_trunc('day', now()) + interval '2 hours',
    null
  )) = (select count(*) from public.programmes),
  'zero-period programmes disappeared from the aggregate report'
);
reset role;

-- 10. Function signature contains no personal or secret-bearing output column.
select pg_temp.assert_true(
  not exists (
    select 1
    from information_schema.parameters parameter
    where parameter.specific_schema = 'public'
      and parameter.specific_name like 'get_operational_reports_%'
      and parameter.parameter_mode = 'OUT'
      and parameter.parameter_name in (
        'full_name', 'email', 'reference', 'provider_response', 'answers',
        'verification_code', 'form_data'
      )
  ),
  'Reports RPC signature exposed a personal or secret-bearing field'
);

-- Anonymous caller cannot execute.
set local role anon;
do $$
begin
  begin
    perform public.get_operational_reports(now() - interval '1 day', now(), null);
    raise exception 'ASSERTION FAILED: anonymous caller unexpectedly executed reports RPC';
  exception when others then
    if sqlerrm = 'ASSERTION FAILED: anonymous caller unexpectedly executed reports RPC' then raise; end if;
    if sqlstate <> '42501' then
      raise exception 'ASSERTION FAILED: expected anon SQLSTATE 42501, got %', sqlstate;
    end if;
  end;
end;
$$;
reset role;

rollback;

select 'PASS — all 10 Reports assertion checks passed' as result;

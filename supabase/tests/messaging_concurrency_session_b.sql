-- NON-PRODUCTION ONLY.
-- Start this entire file in SQL Editor tab B while Session A is sleeping.

begin;

with eligible_pair as (
  select distinct e.applicant_id as student_id, ci.instructor_id
  from public.enrollments e
  join public.profiles student_profile
    on student_profile.id = e.applicant_id and student_profile.role = 'student'
  join public.lms_courses c on c.programme_id = e.programme_id
  join public.lms_course_instructors ci on ci.course_id = c.id
  join public.profiles instructor_profile
    on instructor_profile.id = ci.instructor_id and instructor_profile.role = 'instructor'
  where e.status = 'active' and e.lms_access_granted = true
  order by e.applicant_id, ci.instructor_id
  limit 1
)
select
  set_config('app.messaging_test_student', student_id::text, true),
  set_config('app.messaging_test_instructor', instructor_id::text, true)
from eligible_pair;

set local role authenticated;

select set_config(
  'request.jwt.claims',
  json_build_object(
    'sub', current_setting('app.messaging_test_student'),
    'role', 'authenticated'
  )::text,
  true
);

select set_config(
  'app.messaging_session_b_started_at',
  clock_timestamp()::text,
  false
);

select set_config(
  'app.messaging_session_b_id',
  public.start_conversation(
    current_setting('app.messaging_test_instructor')::uuid
  )::text,
  false
);

commit;

select
  current_setting('app.messaging_session_b_id')::uuid as session_b_id,
  round(
    extract(
      epoch from clock_timestamp()
      - current_setting('app.messaging_session_b_started_at')::timestamptz
    )::numeric,
    2
  ) as wait_seconds;

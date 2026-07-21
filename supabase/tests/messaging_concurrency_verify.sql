-- NON-PRODUCTION ONLY.
-- Run after both concurrency sessions finish. Expected: conversation_count = 1.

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
select count(distinct cp1.conversation_id) as conversation_count
from eligible_pair pair
join public.conversation_participants cp1 on cp1.user_id = pair.student_id
join public.conversation_participants cp2
  on cp2.conversation_id = cp1.conversation_id
 and cp2.user_id = pair.instructor_id;

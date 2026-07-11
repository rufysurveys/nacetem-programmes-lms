-- LMS stabilisation: temporary content seeded from the nacetem-lms PHP
-- reference application. See
-- integration-docs/lms-stabilisation/CONTENT_IMPORT_PLAN.md and
-- PHP_CONTENT_INVENTORY.md for the full review behind this content.
--
-- Idempotent: every row inserted here carries a unique legacy_reference
-- (added by 20260711160000_add_lms_content_source_metadata.sql), and
-- every insert uses "on conflict (legacy_reference) do nothing" - running
-- this file more than once against the same database never creates
-- duplicates.
--
-- Excluded (see PHP_CONTENT_INVENTORY.md "Content that must NOT be
-- imported"): no users, no passwords, no payment/certificate records, no
-- real personal data. Only course titles, module/lesson titles and
-- descriptions, and quiz questions/options are reused; the quiz answer
-- key is written only to lms_quiz_answer_keys, never to a client-facing
-- column, unlike the PHP original which duplicated answers into
-- client-side JavaScript.
--
-- Video note: the two source videos (nacetem-lms/VIDEOS/course1/video1.mp4,
-- video2.mp4) are local files in the read-only PHP reference project and
-- must not be copied into the application (see SECURITY_REVIEW.md and
-- Codex finding H-04). The two lessons below instead use well-known,
-- long-standing public sample videos (Google's Blender Foundation demo
-- clips, hosted on Google Cloud Storage's public sample bucket - the same
-- URLs used in countless official video-player tutorials) purely so the
-- lesson video player can be exercised end-to-end while this course is
-- still a draft. An administrator should replace these with the real
-- re-hosted course videos (e.g. unlisted YouTube uploads) via /admin/lms
-- before publishing this course to real learners - these are demo/test
-- placeholders, not course content, and must not reach a payment-verified
-- student unreplaced.
--
-- Publication: courses are seeded with is_published = false (Codex
-- finding H-02/M-08). Two of the three courses are intentionally empty
-- title/description shells and the populated Nanotechnology course has
-- no working video yet - none of this is ready for a payment-verified
-- learner to see without administrator review first. An administrator
-- reviews the content via /admin/lms and publishes each course only when
-- it is ready, exactly like any admin-authored course.
--
-- Preconditions/postconditions (Codex finding H-01/M-07): the programme
-- slugs referenced below are the *current* canonical slugs after
-- 20260629090000_phase_4_programme_landing_content.sql renamed the
-- original seed slugs. The DO block immediately below verifies all three
-- programmes exist before any insert runs, and the DO block at the end of
-- this file verifies the expected row counts landed - both raise an
-- exception rather than allowing a silent zero-row no-op to be recorded
-- as a successful migration.

do $$
begin
  if not exists (select 1 from public.programmes where slug = 'professional-mtech-nanoscience-nanotechnology') then
    raise exception 'LMS content seed precondition failed: programme slug professional-mtech-nanoscience-nanotechnology not found. Check supabase/migrations/20260629090000_phase_4_programme_landing_content.sql for the current canonical slug before re-running this seed.';
  end if;

  if not exists (select 1 from public.programmes where slug = 'professional-master-technology-management') then
    raise exception 'LMS content seed precondition failed: programme slug professional-master-technology-management not found. Check supabase/migrations/20260629090000_phase_4_programme_landing_content.sql for the current canonical slug before re-running this seed.';
  end if;

  if not exists (select 1 from public.programmes where slug = 'pgd-technology-management') then
    raise exception 'LMS content seed precondition failed: programme slug pgd-technology-management not found. Check supabase/migrations/20260629090000_phase_4_programme_landing_content.sql for the current canonical slug before re-running this seed.';
  end if;
end $$;

-- =========================================================================
-- Course 1: M.Tech Nanotechnology (fully populated - modules, lessons, quiz)
-- =========================================================================

insert into public.lms_courses (programme_id, title, description, is_published, sort_order, source, content_status, imported_at, legacy_reference)
select p.id,
       'M.Tech Nanotechnology',
       p.description,
       false,
       0,
       'nacetem_lms_seed',
       'temporary',
       now(),
       'nacetem-lms:course:1'
from public.programmes p
where p.slug = 'professional-mtech-nanoscience-nanotechnology'
on conflict (legacy_reference) do nothing;

insert into public.lms_modules (course_id, title, description, sort_order, legacy_reference)
select c.id,
       'Module 1: Introduction to Nanotechnology',
       'An Introductory Nanotechnology course explores nanoscale science and engineering, focusing on core ideas, applications, and methods.',
       0,
       'nacetem-lms:course:1:module:1'
from public.lms_courses c
where c.legacy_reference = 'nacetem-lms:course:1'
on conflict (legacy_reference) do nothing;

insert into public.lms_modules (course_id, title, description, sort_order, legacy_reference)
select c.id,
       'Module 2: Nanomaterials and Properties',
       'This module covers types of nanomaterials, key properties, and real-world uses in sensors, coatings, and drug delivery.',
       1,
       'nacetem-lms:course:1:module:2'
from public.lms_courses c
where c.legacy_reference = 'nacetem-lms:course:1'
on conflict (legacy_reference) do nothing;

insert into public.lms_lessons (module_id, title, content, video_url, sort_order, legacy_reference)
select m.id,
       'Introduction to Nanotechnology',
       'An Introductory Nanotechnology course explores nanoscale science and engineering, focusing on core ideas, applications, and methods.' ||
       ' (Demo video below is placeholder test content - an administrator will replace it with the real lesson video before this course is published.)',
       'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/BigBuckBunny.mp4',
       0,
       'nacetem-lms:course:1:lesson:1'
from public.lms_modules m
where m.legacy_reference = 'nacetem-lms:course:1:module:1'
on conflict (legacy_reference) do nothing;

insert into public.lms_lessons (module_id, title, content, video_url, sort_order, legacy_reference)
select m.id,
       'Nanomaterials and Properties',
       'This module covers types of nanomaterials, key properties, and real-world uses in sensors, coatings, and drug delivery.' ||
       ' (Demo video below is placeholder test content - an administrator will replace it with the real lesson video before this course is published.)',
       'https://commondatastorage.googleapis.com/gtv-videos-bucket/sample/ElephantsDream.mp4',
       0,
       'nacetem-lms:course:1:lesson:2'
from public.lms_modules m
where m.legacy_reference = 'nacetem-lms:course:1:module:2'
on conflict (legacy_reference) do nothing;

insert into public.lms_quizzes (course_id, title, pass_mark, is_published, legacy_reference)
select c.id,
       'Nanotechnology Fundamentals',
       70,
       false,
       'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
from public.lms_courses c
where c.legacy_reference = 'nacetem-lms:course:1'
on conflict (legacy_reference) do nothing;

-- 10 questions, transcribed verbatim from nacetem-lms/COURSE-PLAYER.PHP's
-- $examQuestions array. correct_option_index is 0-based and is written
-- only to lms_quiz_answer_keys (never selected by any student-facing
-- query in lms.service.ts).

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'What is nanotechnology?',
       '["A. The study of planets","B. The science of very small materials and structures","C. The study of large buildings","D. The science of weather"]'::jsonb,
       1, 0, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:1'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 1 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:1'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'A nanometer (nm) is equal to:',
       '["A. One meter","B. One centimeter","C. One billionth of a meter","D. One thousand meters"]'::jsonb,
       1, 1, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:2'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 2 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:2'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'Which of the following is commonly measured in nanometers?',
       '["A. Football field","B. Human hair","C. Molecules and atoms","D. Mountains"]'::jsonb,
       1, 2, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:3'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 2 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:3'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'Which industry uses nanotechnology to develop targeted drug delivery systems?',
       '["A. Agriculture","B. Medicine","C. Banking","D. Tourism"]'::jsonb,
       1, 3, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:4'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 1 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:4'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'Which of the following is an advantage of nanotechnology?',
       '["A. Increased pollution only","B. Improved medical treatments","C. Slower computers","D. Reduced product quality"]'::jsonb,
       1, 4, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:5'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 1 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:5'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'Nanotechnology helps make electronic devices:',
       '["A. Bigger and heavier","B. Smaller and faster","C. Larger and slower","D. More expensive only"]'::jsonb,
       1, 5, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:6'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 1 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:6'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'Which material is well known for its exceptional strength and is widely studied in nanotechnology?',
       '["A. Wood","B. Graphene","C. Cotton","D. Paper"]'::jsonb,
       1, 6, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:7'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 1 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:7'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'Nanotechnology can be used in agriculture to:',
       '["A. Destroy all crops","B. Improve fertilizer and pesticide delivery","C. Stop rainfall","D. Increase soil erosion"]'::jsonb,
       1, 7, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:8'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 1 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:8'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'One challenge of nanotechnology is:',
       '["A. It cannot be used in medicine.","B. It has no practical applications.","C. Its possible environmental and health impacts need further study.","D. It only works in space."]'::jsonb,
       1, 8, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:9'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 2 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:9'
on conflict (question_id) do nothing;

insert into public.lms_quiz_questions (quiz_id, question, options, points, sort_order, legacy_reference)
select z.id, 'Which of the following products may contain nanotechnology?',
       '["A. Sunscreen","B. Smartphones","C. Medical bandages","D. All of the above"]'::jsonb,
       1, 9, 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:10'
from public.lms_quizzes z where z.legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals'
on conflict (legacy_reference) do nothing;
insert into public.lms_quiz_answer_keys (question_id, correct_option_index)
select id, 3 from public.lms_quiz_questions where legacy_reference = 'nacetem-lms:course:1:quiz:nanotechnology-fundamentals:question:10'
on conflict (question_id) do nothing;

-- =========================================================================
-- Course 2: M.Tech Technology Management (title/description shell only -
-- no module, lesson, or quiz content exists for this course in the PHP
-- reference; see CONTENT_IMPORT_PLAN.md section 2. An administrator adds
-- modules/lessons via /admin/lms when real content is ready.)
-- =========================================================================

insert into public.lms_courses (programme_id, title, description, is_published, sort_order, source, content_status, imported_at, legacy_reference)
select p.id,
       'M.Tech Technology Management',
       p.description,
       false,
       1,
       'nacetem_lms_seed',
       'temporary',
       now(),
       'nacetem-lms:course:2'
from public.programmes p
where p.slug = 'professional-master-technology-management'
on conflict (legacy_reference) do nothing;

-- =========================================================================
-- Course 3: PGD Technology Management (title/description shell only - same
-- reasoning as Course 2)
-- =========================================================================

insert into public.lms_courses (programme_id, title, description, is_published, sort_order, source, content_status, imported_at, legacy_reference)
select p.id,
       'PGD Technology Management',
       p.description,
       false,
       2,
       'nacetem_lms_seed',
       'temporary',
       now(),
       'nacetem-lms:course:3'
from public.programmes p
where p.slug = 'pgd-technology-management'
on conflict (legacy_reference) do nothing;

-- =========================================================================
-- Postcondition: verify the expected content actually landed before this
-- migration is allowed to be recorded as successful.
-- =========================================================================

do $$
declare
  v_course_count integer;
  v_module_count integer;
  v_lesson_count integer;
  v_question_count integer;
  v_answer_count integer;
begin
  select count(*) into v_course_count from public.lms_courses where source = 'nacetem_lms_seed';
  if v_course_count < 3 then
    raise exception 'LMS content seed postcondition failed: expected 3 nacetem_lms_seed courses, found %.', v_course_count;
  end if;

  select count(*) into v_module_count from public.lms_modules where legacy_reference like 'nacetem-lms:course:1:module:%';
  select count(*) into v_lesson_count from public.lms_lessons where legacy_reference like 'nacetem-lms:course:1:lesson:%';
  select count(*) into v_question_count from public.lms_quiz_questions where legacy_reference like 'nacetem-lms:course:1:quiz:%:question:%';
  select count(*) into v_answer_count
    from public.lms_quiz_answer_keys k
    join public.lms_quiz_questions q on q.id = k.question_id
    where q.legacy_reference like 'nacetem-lms:course:1:quiz:%:question:%';

  if v_module_count < 2 or v_lesson_count < 2 or v_question_count < 10 or v_answer_count < 10 then
    raise exception 'LMS content seed postcondition failed: expected 2 modules, 2 lessons, 10 questions, 10 answer keys for course 1; found modules=%, lessons=%, questions=%, answers=%.',
      v_module_count, v_lesson_count, v_question_count, v_answer_count;
  end if;
end $$;

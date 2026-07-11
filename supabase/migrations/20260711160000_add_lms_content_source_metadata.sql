-- LMS stabilisation: content provenance metadata.
-- Adds columns only; no existing column, table, RLS policy, or data is
-- changed or removed. Every new column is nullable or defaulted, so this
-- is safe to run against an environment that already has admin-authored
-- lms_courses/lms_modules/lms_lessons/lms_quizzes/lms_quiz_questions rows.
--
-- Purpose: let temporary content imported from the nacetem-lms PHP
-- reference (see integration-docs/lms-stabilisation/CONTENT_IMPORT_PLAN.md)
-- be tagged, found, and safely replaced later during formal course
-- onboarding, and let a repeatable seed script avoid creating duplicates.

alter table public.lms_courses
  add column source text not null default 'admin_authored'
    check (source in ('admin_authored', 'nacetem_lms_seed')),
  add column content_status text not null default 'active'
    check (content_status in ('active', 'temporary')),
  add column imported_at timestamptz,
  add column legacy_reference text unique;

alter table public.lms_modules
  add column legacy_reference text unique;

alter table public.lms_lessons
  add column legacy_reference text unique;

alter table public.lms_quizzes
  add column legacy_reference text unique;

alter table public.lms_quiz_questions
  add column legacy_reference text unique;

comment on column public.lms_courses.source is
  'admin_authored (default) or nacetem_lms_seed - where this course row originated.';
comment on column public.lms_courses.content_status is
  'active (default) or temporary - temporary marks placeholder content pending formal course onboarding.';
comment on column public.lms_courses.legacy_reference is
  'Stable idempotency key for repeatable seed scripts, e.g. nacetem-lms:course:1. Null for admin-authored courses.';

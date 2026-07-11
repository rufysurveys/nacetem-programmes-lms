-- Adds the 'instructor' role value to the existing public.user_role enum.
--
-- This file must contain ONLY this statement. PostgreSQL forbids referencing
-- a newly added enum value within the same transaction that added it
-- ("unsafe use of new value of enum type"). Run this file as its own,
-- standalone SQL Editor execution (or its own migration step) and confirm it
-- succeeds before running any file that mentions 'instructor'. See
-- integration-docs/forum/SUPABASE_EXECUTION_GUIDE.md for the full procedure.
alter type public.user_role add value if not exists 'instructor';

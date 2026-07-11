import type { User } from '@supabase/supabase-js';

export type UserRole =
  | 'applicant'
  | 'student'
  | 'admin'
  | 'super_admin'
  | 'admissions_officer'
  | 'finance_officer'
  | 'instructor';

export type Profile = {
  id: string;
  full_name: string | null;
  email: string;
  role: UserRole;
  created_at: string;
  updated_at: string;
};

export type AuthUser = {
  user: User;
  profile: Profile | null;
};

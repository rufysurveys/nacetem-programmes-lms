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
  first_name: string | null;
  last_name: string | null;
  full_name: string | null;
  email: string;
  role: UserRole;
  phone_country_code: string;
  phone_number: string | null;
  timezone: string;
  notification_preference: 'important' | 'all' | 'none';
  created_at: string;
  updated_at: string;
};

export type AuthUser = {
  user: User;
  profile: Profile | null;
};

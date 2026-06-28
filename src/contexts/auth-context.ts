import type { Session } from '@supabase/supabase-js';
import { createContext } from 'react';
import type { Profile } from '../types/auth';

export type SignUpInput = {
  fullName: string;
  email: string;
  password: string;
};

export type AuthContextValue = {
  session: Session | null;
  profile: Profile | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (input: SignUpInput) => Promise<string | null>;
  signOut: () => Promise<void>;
  refreshProfile: () => Promise<void>;
};

export const AuthContext = createContext<AuthContextValue | undefined>(undefined);

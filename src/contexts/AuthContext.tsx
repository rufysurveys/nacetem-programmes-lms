import type { Session } from '@supabase/supabase-js';
import type { ReactNode } from 'react';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { AuthContext, type AuthContextValue, type SignUpInput } from './auth-context';
import { isSupabaseConfigured, supabase } from '../lib/supabase/client';
import type { Profile } from '../types/auth';

async function fetchProfile(userId: string) {
  if (!supabase) {
    return null;
  }

  const { data, error } = await supabase.from('profiles').select('*').eq('id', userId).maybeSingle();

  if (error) {
    throw error;
  }

  return data as Profile | null;
}

async function ensureApplicantProfile(session: Session, fullName?: string) {
  if (!supabase) {
    return null;
  }

  const profile = await fetchProfile(session.user.id);

  if (profile) {
    return profile;
  }

  const { data, error } = await supabase
    .from('profiles')
    .insert({
      id: session.user.id,
      email: session.user.email ?? '',
      full_name: fullName ?? session.user.user_metadata.full_name ?? null,
      role: 'applicant',
    })
    .select('*')
    .single();

  if (error) {
    throw error;
  }

  return data as Profile;
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<Session | null>(null);
  const [profile, setProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refreshProfile = useCallback(async () => {
    if (!session) {
      setProfile(null);
      return;
    }

    try {
      setError(null);
      const nextProfile = await ensureApplicantProfile(session);
      setProfile(nextProfile);
    } catch (profileError) {
      setProfile(null);
      setError(profileError instanceof Error ? profileError.message : 'Unable to load profile.');
    }
  }, [session]);

  useEffect(() => {
    if (!isSupabaseConfigured || !supabase) {
      setLoading(false);
      setError('Supabase is not configured. Add VITE_SUPABASE_URL and VITE_SUPABASE_ANON_KEY.');
      return;
    }

    const client = supabase;
    let mounted = true;

    async function loadSession() {
      setLoading(true);
      const { data, error: sessionError } = await client.auth.getSession();

      if (!mounted) {
        return;
      }

      if (sessionError) {
        setError(sessionError.message);
        setSession(null);
        setProfile(null);
        setLoading(false);
        return;
      }

      setSession(data.session);

      if (data.session) {
        try {
          const nextProfile = await ensureApplicantProfile(data.session);

          if (mounted) {
            setProfile(nextProfile);
          }
        } catch (profileError) {
          if (mounted) {
            setError(profileError instanceof Error ? profileError.message : 'Unable to load profile.');
          }
        }
      }

      if (mounted) {
        setLoading(false);
      }
    }

    loadSession();

    const {
      data: { subscription },
    } = client.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);

      if (!nextSession) {
        setProfile(null);
        setLoading(false);
        return;
      }

      setLoading(true);
      ensureApplicantProfile(nextSession)
        .then((nextProfile) => {
          setProfile(nextProfile);
          setError(null);
        })
        .catch((profileError) => {
          setProfile(null);
          setError(profileError instanceof Error ? profileError.message : 'Unable to load profile.');
        })
        .finally(() => setLoading(false));
    });

    return () => {
      mounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const signIn = useCallback(async (email: string, password: string) => {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }

    setError(null);
    const { error: signInError } = await supabase.auth.signInWithPassword({ email, password });

    if (signInError) {
      throw signInError;
    }
  }, []);

  const signUp = useCallback(async ({ fullName, email, password }: SignUpInput) => {
    if (!supabase) {
      throw new Error('Supabase is not configured.');
    }

    setError(null);
    const { data, error: signUpError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
        },
      },
    });

    if (signUpError) {
      throw signUpError;
    }

    if (data.session) {
      const nextProfile = await ensureApplicantProfile(data.session, fullName);
      setSession(data.session);
      setProfile(nextProfile);
      return null;
    }

    return 'Registration submitted. Please check your email to confirm your account.';
  }, []);

  const signOut = useCallback(async () => {
    if (!supabase) {
      return;
    }

    const { error: signOutError } = await supabase.auth.signOut();

    if (signOutError) {
      throw signOutError;
    }

    setSession(null);
    setProfile(null);
  }, []);

  const value = useMemo<AuthContextValue>(
    () => ({
      session,
      profile,
      loading,
      error,
      isAuthenticated: Boolean(session),
      signIn,
      signUp,
      signOut,
      refreshProfile,
    }),
    [error, loading, profile, refreshProfile, session, signIn, signOut, signUp],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

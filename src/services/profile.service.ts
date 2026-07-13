import { supabase } from '../lib/supabase/client';
import type { Profile } from '../types/auth';

export type ProfileSettingsInput = {
  firstName: string;
  lastName: string;
  phoneCountryCode: string;
  phoneNumber: string;
  timezone: string;
  notificationPreference: Profile['notification_preference'];
};

export async function updateOwnProfileSettings(input: ProfileSettingsInput) {
  if (!supabase) {
    throw new Error('Supabase is not configured.');
  }

  const { data: sessionData, error: sessionError } = await supabase.auth.getSession();

  if (sessionError) {
    throw new Error(sessionError.message);
  }

  const userId = sessionData.session?.user.id;

  if (!userId) {
    throw new Error('Authentication required.');
  }

  const firstName = input.firstName.trim();
  const lastName = input.lastName.trim();
  const fullName = [firstName, lastName].filter(Boolean).join(' ') || null;

  const { data, error } = await supabase
    .from('profiles')
    .update({
      first_name: firstName || null,
      last_name: lastName || null,
      full_name: fullName,
      phone_country_code: input.phoneCountryCode,
      phone_number: input.phoneNumber.trim() || null,
      timezone: input.timezone,
      notification_preference: input.notificationPreference,
    })
    .eq('id', userId)
    .select('*')
    .single();

  if (error) {
    if (
      error.code === 'PGRST204' ||
      error.code === '42501' ||
      error.message.includes('first_name') ||
      error.message.includes('phone_country_code') ||
      error.message.includes('permission denied')
    ) {
      throw new Error('Profile saving is not active yet. Please apply the latest Supabase migration.');
    }

    throw new Error(error.message);
  }

  return data as Profile;
}

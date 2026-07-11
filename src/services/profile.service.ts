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

  const { data, error } = await supabase.rpc('update_own_profile_settings', {
    p_first_name: input.firstName,
    p_last_name: input.lastName,
    p_phone_country_code: input.phoneCountryCode,
    p_phone_number: input.phoneNumber,
    p_timezone: input.timezone,
    p_notification_preference: input.notificationPreference,
  });

  if (error) {
    if (error.code === 'PGRST202' || error.message.includes('update_own_profile_settings')) {
      throw new Error('Profile saving is not active yet. Please apply the latest Supabase migration.');
    }

    throw new Error(error.message);
  }

  return data as Profile;
}

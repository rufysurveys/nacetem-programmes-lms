import {
  ArrowRight,
  Bell,
  Camera,
  ChevronDown,
  Globe2,
  KeyRound,
  LogOut,
  Mail,
  ShieldCheck,
  UserRound,
} from 'lucide-react';
import type { FormEvent } from 'react';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { useAuth } from '../../hooks/useAuth';
import { getRoleHome } from '../../lib/auth/roles';
import {
  updateOwnProfileSettings,
  type ProfileSettingsInput,
} from '../../services/profile.service';
import type { Profile } from '../../types/auth';

function formatRole(role?: string | null) {
  if (!role) {
    return 'Account';
  }

  return role
    .replace(/_/g, ' ')
    .replace(/\b\w/g, (letter) => letter.toUpperCase());
}

function splitName(fullName?: string | null) {
  const parts = fullName?.trim().split(/\s+/).filter(Boolean) ?? [];
  const [firstName = '', ...rest] = parts;

  return {
    firstName,
    lastName: rest.join(' '),
  };
}

function getInitials(name?: string | null, email?: string | null) {
  const source = name?.trim() || email?.trim() || 'Admin';
  const words = source.split(/\s+/);

  if (words.length === 1) {
    return words[0].slice(0, 2).toUpperCase();
  }

  return `${words[0][0]}${words[1][0]}`.toUpperCase();
}

const phoneCountries = [
  { label: 'Nigeria', code: '+234' },
  { label: 'Ghana', code: '+233' },
  { label: 'Kenya', code: '+254' },
  { label: 'South Africa', code: '+27' },
  { label: 'United Kingdom', code: '+44' },
  { label: 'United States', code: '+1' },
];

function getProfileSettings(profile?: Profile | null): ProfileSettingsInput {
  const fallbackName = splitName(profile?.full_name);

  return {
    firstName: profile?.first_name ?? fallbackName.firstName,
    lastName: profile?.last_name ?? fallbackName.lastName,
    phoneCountryCode: profile?.phone_country_code ?? '+234',
    phoneNumber: profile?.phone_number ?? '',
    timezone: profile?.timezone ?? 'Africa/Lagos',
    notificationPreference: profile?.notification_preference ?? 'important',
  };
}

export function ProfilePage() {
  const { loading, profile, refreshProfile, signOut } = useAuth();
  const [formData, setFormData] = useState<ProfileSettingsInput>(() => getProfileSettings(profile));
  const [showSavedMessage, setShowSavedMessage] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const navigate = useNavigate();
  const accountName = profile?.full_name || 'Admin';
  const roleLabel = formatRole(profile?.role);
  const roleHome = getRoleHome(profile?.role);
  const initials = getInitials(profile?.full_name, profile?.email);

  async function handleLogout() {
    await signOut();
    navigate('/', { replace: true });
  }

  function updateField<Key extends keyof ProfileSettingsInput>(
    key: Key,
    value: ProfileSettingsInput[Key],
  ) {
    setFormData((current) => ({
      ...current,
      [key]: value,
    }));
    setSaveError(null);
  }

  async function handleSaveChanges(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true);
    setSaveError(null);
    setShowSavedMessage(false);

    try {
      await updateOwnProfileSettings(formData);
      await refreshProfile();
      setShowSavedMessage(true);
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : 'Unable to save profile changes.');
    } finally {
      setSaving(false);
    }
  }

  useEffect(() => {
    setFormData(getProfileSettings(profile));
  }, [profile]);

  useEffect(() => {
    if (!showSavedMessage) {
      return undefined;
    }

    const timeoutId = window.setTimeout(() => {
      setShowSavedMessage(false);
    }, 10000);

    return () => window.clearTimeout(timeoutId);
  }, [showSavedMessage]);

  return (
    <PageShell
      eyebrow="Profile"
      title="Account Settings"
      description="Manage profile details, security controls, preferences, and workspace access."
    >
      <section className="mx-auto w-full max-w-6xl">
        {!profile ? (
          <Alert tone="error">Your profile could not be loaded.</Alert>
        ) : (
          <div className="grid gap-6 lg:grid-cols-[minmax(280px,0.85fr)_minmax(0,1.6fr)]">
            <aside className="rounded border border-slate-200 bg-white p-6 shadow-sm dark:rounded-2xl dark:border-white/10 dark:bg-white/5 dark:shadow-2xl dark:backdrop-blur-xl">
              <div className="flex flex-col items-center text-center">
                <label
                  htmlFor="avatar-upload"
                  className="group relative grid h-28 w-28 cursor-pointer place-items-center rounded-full border border-brand-100 bg-brand-50 text-3xl font-bold text-brand-700 transition hover:border-brand-200 hover:bg-brand-100 focus-within:ring-4 focus-within:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-emerald-300 dark:hover:border-white/20 dark:hover:bg-white/10 dark:focus-within:ring-white/20"
                  aria-label="Upload avatar"
                >
                  <span>{initials}</span>
                  <span className="absolute bottom-1 right-1 grid h-9 w-9 place-items-center rounded-full border border-white bg-brand-700 text-white shadow-sm transition group-hover:bg-brand-600 dark:border-white/10">
                    <Camera className="h-4 w-4" aria-hidden="true" />
                  </span>
                  <input id="avatar-upload" type="file" accept="image/*" className="sr-only" />
                </label>

                <h2 className="mt-5 text-2xl font-bold text-slate-950 dark:text-white">{accountName}</h2>
                <p className="mt-1 flex items-center gap-2 text-sm text-slate-500 dark:text-gray-400">
                  <Mail className="h-4 w-4" aria-hidden="true" />
                  {profile.email}
                </p>
                <span className="mt-4 inline-flex items-center gap-2 rounded-full border border-brand-100 bg-brand-50 px-3 py-1.5 text-sm font-semibold text-brand-700 dark:border-white/10 dark:bg-white/5 dark:text-emerald-300">
                  <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                  {roleLabel}
                </span>
              </div>
              <div className="mt-6 grid gap-3 border-t border-slate-100 pt-6 dark:border-white/10">
                <Link
                  to={roleHome}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md bg-brand-700 px-4 text-sm font-semibold text-white transition hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100"
                >
                  Go to workspace
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  disabled={loading}
                  className="inline-flex h-11 items-center justify-center gap-2 rounded-md border border-slate-300 bg-white px-4 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 disabled:cursor-not-allowed disabled:opacity-60 dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:border-white/20 dark:hover:bg-white/10 dark:focus:ring-white/20"
                >
                  <LogOut className="h-4 w-4" aria-hidden="true" />
                  Logout
                </button>
              </div>
            </aside>

            <form
              className="rounded border border-slate-200 bg-white shadow-sm dark:rounded-2xl dark:border-white/10 dark:bg-white/5 dark:shadow-2xl dark:backdrop-blur-xl"
              onSubmit={handleSaveChanges}
            >
              <section className="p-6">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded bg-brand-50 text-brand-700 dark:bg-white/5 dark:text-emerald-300">
                    <UserRound className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Personal Information</h2>
                    <p className="text-sm text-slate-500 dark:text-gray-400">Update the details shown on your account.</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">First Name</span>
                    <input
                      type="text"
                      value={formData.firstName}
                      onChange={(event) => updateField('firstName', event.target.value)}
                      className="mt-2 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-700 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-white/20 dark:focus:border-transparent dark:focus:ring-white/20"
                    />
                  </label>
                  <label className="block">
                    <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">Last Name</span>
                    <input
                      type="text"
                      value={formData.lastName}
                      onChange={(event) => updateField('lastName', event.target.value)}
                      className="mt-2 h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-700 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-white/20 dark:focus:border-transparent dark:focus:ring-white/20"
                    />
                  </label>
                  <label className="block sm:col-span-2">
                    <span className="text-sm font-semibold text-slate-700 dark:text-gray-300">Phone Number</span>
                    <div className="mt-2 grid gap-3 sm:grid-cols-[minmax(180px,0.55fr)_minmax(0,1fr)]">
                      <span className="relative block">
                        <select
                          value={formData.phoneCountryCode}
                          onChange={(event) => updateField('phoneCountryCode', event.target.value)}
                          aria-label="Phone country code"
                          className="h-11 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-10 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-400 focus:border-brand-700 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:[color-scheme:dark] dark:hover:border-white/20 dark:focus:border-transparent dark:focus:ring-white/20"
                        >
                          {phoneCountries.map((country) => (
                            <option key={country.code} value={country.code}>
                              {country.label} ({country.code})
                            </option>
                          ))}
                        </select>
                        <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                      </span>
                      <input
                        type="tel"
                        value={formData.phoneNumber}
                        onChange={(event) => updateField('phoneNumber', event.target.value)}
                        placeholder="801 234 5678"
                        aria-label="Phone number"
                        className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm text-slate-950 outline-none transition placeholder:text-slate-400 hover:border-slate-400 focus:border-brand-700 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:placeholder:text-gray-400 dark:hover:border-white/20 dark:focus:border-transparent dark:focus:ring-white/20"
                      />
                    </div>
                  </label>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="submit"
                    disabled={saving}
                    className="inline-flex h-11 items-center justify-center rounded-md bg-brand-700 px-5 text-sm font-semibold text-white transition hover:bg-brand-600 focus:outline-none focus:ring-4 focus:ring-brand-100 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {saving ? 'Saving...' : 'Save Changes'}
                  </button>
                </div>
                {showSavedMessage ? (
                  <div className="mt-4">
                    <Alert tone="success">Changes Saved Successfully</Alert>
                  </div>
                ) : null}
                {saveError ? (
                  <div className="mt-4">
                    <Alert tone="error">{saveError}</Alert>
                  </div>
                ) : null}
              </section>

              <section className="border-t border-slate-100 p-6 dark:border-white/10">
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                  <div className="flex items-center gap-3">
                    <span className="grid h-10 w-10 place-items-center rounded bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-gray-300">
                      <KeyRound className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <div>
                      <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Security</h2>
                      <p className="text-sm text-slate-500 dark:text-gray-400">Review password and account protection settings.</p>
                    </div>
                  </div>
                  <span className="inline-flex w-fit items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-sm font-semibold text-emerald-700 dark:border-emerald-400/20 dark:bg-emerald-400/10 dark:text-emerald-300">
                    <ShieldCheck className="h-4 w-4" aria-hidden="true" />
                    2FA ready
                  </span>
                </div>

                <div className="mt-5 flex justify-end">
                  <button
                    type="button"
                    className="inline-flex h-11 items-center justify-center rounded-md border border-slate-300 bg-white px-5 text-sm font-semibold text-slate-700 transition hover:border-slate-400 hover:bg-slate-50 focus:outline-none focus:ring-4 focus:ring-slate-200 dark:border-white/10 dark:bg-white/5 dark:text-gray-300 dark:hover:border-white/20 dark:hover:bg-white/10 dark:focus:ring-white/20"
                  >
                    Change Password
                  </button>
                </div>
              </section>

              <section className="border-t border-slate-100 p-6 dark:border-white/10">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded bg-slate-100 text-slate-700 dark:bg-white/5 dark:text-gray-300">
                    <Globe2 className="h-5 w-5" aria-hidden="true" />
                  </span>
                  <div>
                    <h2 className="text-lg font-semibold text-slate-950 dark:text-white">Preferences</h2>
                    <p className="text-sm text-slate-500 dark:text-gray-400">Set regional and notification preferences.</p>
                  </div>
                </div>

                <div className="mt-5 grid gap-4 sm:grid-cols-2">
                  <label className="block">
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-gray-300">
                      <Globe2 className="h-4 w-4" aria-hidden="true" />
                      Timezone
                    </span>
                    <span className="relative mt-2 block">
                      <select
                        value={formData.timezone}
                        onChange={(event) => updateField('timezone', event.target.value)}
                        className="h-11 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-10 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-400 focus:border-brand-700 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:[color-scheme:dark] dark:hover:border-white/20 dark:focus:border-transparent dark:focus:ring-white/20"
                      >
                        <option value="Africa/Lagos">Africa/Lagos</option>
                        <option value="UTC">UTC</option>
                        <option value="Europe/London">Europe/London</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    </span>
                  </label>
                  <label className="block">
                    <span className="flex items-center gap-2 text-sm font-semibold text-slate-700 dark:text-gray-300">
                      <Bell className="h-4 w-4" aria-hidden="true" />
                      Notifications
                    </span>
                    <span className="relative mt-2 block">
                      <select
                        value={formData.notificationPreference}
                        onChange={(event) =>
                          updateField(
                            'notificationPreference',
                            event.target.value as ProfileSettingsInput['notificationPreference'],
                          )
                        }
                        className="h-11 w-full appearance-none rounded-md border border-slate-300 bg-white px-3 pr-10 text-sm font-medium text-slate-800 outline-none transition hover:border-slate-400 focus:border-brand-700 focus:ring-4 focus:ring-brand-100 dark:border-white/10 dark:bg-white/5 dark:text-white dark:[color-scheme:dark] dark:hover:border-white/20 dark:focus:border-transparent dark:focus:ring-white/20"
                      >
                        <option value="important">Important updates only</option>
                        <option value="all">All notifications</option>
                        <option value="none">Do not notify me</option>
                      </select>
                      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" aria-hidden="true" />
                    </span>
                  </label>
                </div>
              </section>
            </form>
          </div>
        )}
      </section>
    </PageShell>
  );
}

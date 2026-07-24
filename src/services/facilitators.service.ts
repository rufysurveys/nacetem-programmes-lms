import { supabase } from '../lib/supabase/client';

export type FacilitatorProfile = {
  id: string;
  name: string;
  role: string;
  bio: string;
  photoUrl: string | null;
  cvUrl: string | null;
  created_at: string;
};

const storageKey = 'nacetem_facilitators';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your Supabase URL and anon key to .env.local.');
  }

  return supabase;
}

function sanitizeSlug(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/(^-|-$)/g, '') || 'facilitator';
}

function getExtension(fileName: string) {
  const match = fileName.match(/\.([a-z0-9]+)$/i);
  return match?.[1] ?? 'bin';
}

async function uploadFacilitatorAsset(client: ReturnType<typeof requireSupabase>, file: File, kind: 'photo' | 'cv', name: string) {
  const slug = sanitizeSlug(name);
  const extension = getExtension(file.name);
  const storagePath = `facilitators/${slug}/${kind}.${extension}`;

  const { error: uploadError } = await client.storage
    .from('application-documents')
    .upload(storagePath, file, { upsert: true });

  if (uploadError) {
    throw uploadError;
  }

  const { data: signedUrlData, error: signedUrlError } = await client.storage
    .from('application-documents')
    .createSignedUrl(storagePath, 60 * 60 * 24 * 365);

  if (signedUrlError) {
    throw signedUrlError;
  }

  return signedUrlData.signedUrl;
}

function readStoredProfiles(): FacilitatorProfile[] {
  if (typeof window === 'undefined') {
    return [];
  }

  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) {
      return [];
    }

    const parsed = JSON.parse(raw) as FacilitatorProfile[];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function writeStoredProfiles(profiles: FacilitatorProfile[]) {
  if (typeof window === 'undefined') {
    return;
  }

  window.localStorage.setItem(storageKey, JSON.stringify(profiles));
}

export function getStoredFacilitators() {
  return readStoredProfiles();
}

export async function uploadFacilitatorProfile(values: {
  name: string;
  role: string;
  bio: string;
  photoFile?: File | null;
  cvFile?: File | null;
}) {
  const client = requireSupabase();

  const [photoUrl, cvUrl] = await Promise.all([
    values.photoFile ? uploadFacilitatorAsset(client, values.photoFile, 'photo', values.name) : Promise.resolve(null),
    values.cvFile ? uploadFacilitatorAsset(client, values.cvFile, 'cv', values.name) : Promise.resolve(null),
  ]);

  const profile: FacilitatorProfile = {
    id: `${Date.now()}`,
    name: values.name.trim(),
    role: values.role.trim(),
    bio: values.bio.trim(),
    photoUrl,
    cvUrl,
    created_at: new Date().toISOString(),
  };

  const nextProfiles = [profile, ...readStoredProfiles()];
  writeStoredProfiles(nextProfiles);
  return nextProfiles;
}

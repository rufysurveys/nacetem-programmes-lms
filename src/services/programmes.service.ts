import { supabase } from '../lib/supabase/client';
import type { Programme, ProgrammeFormValues } from '../types/programme';

const selectProgrammeFields =
  'id,title,slug,description,hero_headline,hero_subheading,overview,positioning,duration,study_mode,application_fee,tuition_fee,application_processing_time,why_choose,admission_requirements,target_audience,learning_outcomes,graduation_requirements,curriculum_highlights,career_opportunities,professional_value,application_process,faqs,hero_image_url,is_published,created_at,updated_at';

function requireSupabase() {
  if (!supabase) {
    throw new Error('Supabase is not configured. Add your Supabase URL and anon key to .env.local.');
  }

  return supabase;
}

function toProgramme(data: unknown) {
  return data as Programme;
}

function toProgrammeList(data: unknown[] | null) {
  return (data ?? []).map(toProgramme);
}

function normalizeProgrammePayload(values: ProgrammeFormValues) {
  return {
    title: values.title.trim(),
    slug: values.slug.trim(),
    description: values.description.trim(),
    hero_headline: values.hero_headline.trim(),
    hero_subheading: values.hero_subheading.trim(),
    overview: values.overview.trim(),
    positioning: values.positioning.trim(),
    duration: values.duration.trim(),
    study_mode: values.study_mode.trim(),
    application_fee: values.application_fee,
    tuition_fee: values.tuition_fee,
    application_processing_time: values.application_processing_time.trim(),
    why_choose: values.why_choose,
    admission_requirements: values.admission_requirements,
    target_audience: values.target_audience,
    learning_outcomes: values.learning_outcomes,
    graduation_requirements: values.graduation_requirements,
    curriculum_highlights: values.curriculum_highlights,
    career_opportunities: values.career_opportunities,
    professional_value: values.professional_value.trim(),
    application_process: values.application_process,
    faqs: values.faqs,
    hero_image_url: values.hero_image_url.trim() || null,
    is_published: values.is_published,
  };
}

export async function getPublishedProgrammes() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('programmes')
    .select(selectProgrammeFields)
    .eq('is_published', true)
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return toProgrammeList(data);
}

export async function getPublishedProgrammeBySlug(slug: string) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('programmes')
    .select(selectProgrammeFields)
    .eq('slug', slug)
    .eq('is_published', true)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return data ? toProgramme(data) : null;
}

export async function getAdminProgrammes() {
  const client = requireSupabase();
  const { data, error } = await client
    .from('programmes')
    .select(selectProgrammeFields)
    .order('created_at', { ascending: true });

  if (error) {
    throw error;
  }

  return toProgrammeList(data);
}

export async function createProgramme(values: ProgrammeFormValues) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('programmes')
    .insert(normalizeProgrammePayload(values))
    .select(selectProgrammeFields)
    .single();

  if (error) {
    throw error;
  }

  return toProgramme(data);
}

export async function updateProgramme(id: string, values: ProgrammeFormValues) {
  const client = requireSupabase();
  const { data, error } = await client
    .from('programmes')
    .update(normalizeProgrammePayload(values))
    .eq('id', id)
    .select(selectProgrammeFields)
    .single();

  if (error) {
    throw error;
  }

  return toProgramme(data);
}

export async function deleteProgramme(id: string) {
  const client = requireSupabase();
  const { error } = await client
    .from('programmes')
    .delete()
    .eq('id', id);

  if (error) {
    throw error;
  }
}

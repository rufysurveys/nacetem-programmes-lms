import type { FormEvent } from 'react';
import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAdminProgrammes } from '../../hooks/useProgrammes';
import { formatCurrency, slugify } from '../../lib/utils/format';
import { createProgramme, updateProgramme } from '../../services/programmes.service';
import type {
  Programme,
  ProgrammeCurriculumSection,
  ProgrammeFaq,
  ProgrammeFormValues,
} from '../../types/programme';

const emptyProgrammeForm: ProgrammeFormValues = {
  title: '',
  slug: '',
  description: '',
  hero_headline: '',
  hero_subheading: '',
  overview: '',
  positioning: '',
  duration: '',
  study_mode: '',
  application_fee: 500000,
  tuition_fee: 0,
  application_processing_time:
    'Applications are processed within 5 to 10 business days after successful application fee payment.',
  why_choose: [],
  admission_requirements: [],
  target_audience: [],
  learning_outcomes: [],
  graduation_requirements: [],
  curriculum_highlights: [],
  career_opportunities: [],
  professional_value: '',
  application_process: [],
  faqs: [],
  hero_image_url: '',
  is_published: false,
};

function toTextareaValue(items: string[]) {
  return items.join('\n');
}

function fromTextareaValue(value: string) {
  return value
    .split('\n')
    .map((item) => item.trim())
    .filter(Boolean);
}

function toFormValues(programme: Programme): ProgrammeFormValues {
  return {
    title: programme.title,
    slug: programme.slug,
    description: programme.description,
    hero_headline: programme.hero_headline,
    hero_subheading: programme.hero_subheading,
    overview: programme.overview,
    positioning: programme.positioning,
    duration: programme.duration,
    study_mode: programme.study_mode,
    application_fee: programme.application_fee,
    tuition_fee: programme.tuition_fee,
    application_processing_time: programme.application_processing_time,
    why_choose: programme.why_choose,
    admission_requirements: programme.admission_requirements,
    target_audience: programme.target_audience,
    learning_outcomes: programme.learning_outcomes,
    graduation_requirements: programme.graduation_requirements,
    curriculum_highlights: programme.curriculum_highlights,
    career_opportunities: programme.career_opportunities,
    professional_value: programme.professional_value,
    application_process: programme.application_process,
    faqs: programme.faqs,
    hero_image_url: programme.hero_image_url ?? '',
    is_published: programme.is_published,
  };
}

function toCurriculumJson(value: ProgrammeCurriculumSection[]) {
  return JSON.stringify(value, null, 2);
}

function fromCurriculumJson(value: string) {
  const parsed = JSON.parse(value) as ProgrammeCurriculumSection[];

  if (!Array.isArray(parsed)) {
    throw new Error('Curriculum highlights must be a JSON array.');
  }

  return parsed
    .map((section) => ({
      title: String(section.title ?? '').trim(),
      items: Array.isArray(section.items)
        ? section.items.map((item) => String(item).trim()).filter(Boolean)
        : [],
    }))
    .filter((section) => section.title && section.items.length > 0);
}

function moneyToNaira(kobo: number) {
  return String(Math.round(kobo / 100));
}

type CurriculumEditorProps = {
  value: ProgrammeCurriculumSection[];
  onChange: (items: ProgrammeCurriculumSection[]) => void;
};

function CurriculumEditor({ value, onChange }: CurriculumEditorProps) {
  const [draft, setDraft] = useState(toCurriculumJson(value));
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    setDraft(toCurriculumJson(value));
  }, [value]);

  function handleChange(nextValue: string) {
    setDraft(nextValue);

    try {
      onChange(fromCurriculumJson(nextValue));
      setError(null);
    } catch (parseError) {
      setError(parseError instanceof Error ? parseError.message : 'Invalid curriculum JSON.');
    }
  }

  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700">Curriculum highlights</span>
      <textarea
        value={draft}
        onChange={(event) => handleChange(event.target.value)}
        rows={12}
        className="mt-2 w-full rounded border border-slate-300 px-4 py-3 font-mono text-xs outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
        placeholder='[{"title":"First Semester","items":["Course one","Course two"]}]'
      />
      {error ? <p className="mt-2 text-xs font-semibold text-red-700">{error}</p> : null}
    </label>
  );
}

function nairaToKobo(value: string) {
  const parsed = Number(value);
  return Number.isFinite(parsed) && parsed > 0 ? Math.round(parsed * 100) : 0;
}

type TextareaListFieldProps = {
  label: string;
  value: string[];
  onChange: (items: string[]) => void;
};

function TextareaListField({ label, value, onChange }: TextareaListFieldProps) {
  return (
    <label className="block">
      <span className="text-sm font-semibold text-slate-700">{label}</span>
      <textarea
        value={toTextareaValue(value)}
        onChange={(event) => onChange(fromTextareaValue(event.target.value))}
        rows={5}
        className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
        placeholder="Enter one item per line"
      />
    </label>
  );
}

type FaqEditorProps = {
  faqs: ProgrammeFaq[];
  onChange: (faqs: ProgrammeFaq[]) => void;
};

function FaqEditor({ faqs, onChange }: FaqEditorProps) {
  function updateFaq(index: number, key: keyof ProgrammeFaq, value: string) {
    onChange(faqs.map((faq, currentIndex) => (currentIndex === index ? { ...faq, [key]: value } : faq)));
  }

  function removeFaq(index: number) {
    onChange(faqs.filter((_faq, currentIndex) => currentIndex !== index));
  }

  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <h3 className="text-sm font-semibold text-slate-700">FAQs</h3>
        <button
          type="button"
          onClick={() => onChange([...faqs, { question: '', answer: '' }])}
          className="rounded border border-slate-300 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-50"
        >
          Add FAQ
        </button>
      </div>
      <div className="mt-3 space-y-4">
        {faqs.length === 0 ? (
          <Alert>No FAQs added yet.</Alert>
        ) : (
          faqs.map((faq, index) => (
            <div key={index} className="rounded border border-slate-200 bg-slate-50 p-4">
              <label className="block">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Question
                </span>
                <input
                  type="text"
                  value={faq.question}
                  onChange={(event) => updateFaq(index, 'question', event.target.value)}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="mt-3 block">
                <span className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Answer
                </span>
                <textarea
                  value={faq.answer}
                  onChange={(event) => updateFaq(index, 'answer', event.target.value)}
                  rows={3}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <button
                type="button"
                onClick={() => removeFaq(index)}
                className="mt-3 rounded border border-red-200 px-3 py-2 text-xs font-semibold text-red-700 transition hover:bg-red-50"
              >
                Remove
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export function ProgrammesAdminPage() {
  const { data: programmes, error, loading, refresh } = useAdminProgrammes();
  const [selectedProgrammeId, setSelectedProgrammeId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<ProgrammeFormValues>(emptyProgrammeForm);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);

  const selectedProgramme = useMemo(
    () => programmes.find((programme) => programme.id === selectedProgrammeId) ?? null,
    [programmes, selectedProgrammeId],
  );

  useEffect(() => {
    if (selectedProgramme) {
      setFormValues(toFormValues(selectedProgramme));
    }
  }, [selectedProgramme]);

  function startNewProgramme() {
    setSelectedProgrammeId(null);
    setFormValues(emptyProgrammeForm);
    setFormError(null);
    setSuccessMessage(null);
  }

  function updateField<Key extends keyof ProgrammeFormValues>(
    key: Key,
    value: ProgrammeFormValues[Key],
  ) {
    setFormValues((current) => ({ ...current, [key]: value }));
  }

  function handleTitleChange(title: string) {
    setFormValues((current) => ({
      ...current,
      title,
      slug: current.slug || slugify(title),
    }));
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setFormError(null);
    setSuccessMessage(null);

    try {
      const cleanFaqs = formValues.faqs.filter(
        (faq) => faq.question.trim().length > 0 && faq.answer.trim().length > 0,
      );
      const normalizedSlug = slugify(formValues.slug || formValues.title);

      if (!normalizedSlug) {
        throw new Error('Programme slug is required.');
      }

      const payload = { ...formValues, slug: normalizedSlug, faqs: cleanFaqs };
      const savedProgramme = selectedProgramme
        ? await updateProgramme(selectedProgramme.id, payload)
        : await createProgramme(payload);

      await refresh();
      setSelectedProgrammeId(savedProgramme.id);
      setSuccessMessage('Programme saved successfully.');
    } catch (saveError) {
      setFormError(saveError instanceof Error ? saveError.message : 'Unable to save programme.');
    } finally {
      setSubmitting(false);
    }
  }

  if (loading) {
    return <LoadingState title="Loading CMS" description="Fetching programme records." />;
  }

  return (
    <PageShell
      eyebrow="Programme CMS"
      title="Manage programmes"
      description="Create, edit, publish, and maintain programme landing page content from the database."
      backLink={{ label: 'Back to Admin Dashboard', to: '/admin' }}
    >
      {error ? <Alert tone="error">{error}</Alert> : null}

      <div className="mt-6 grid gap-8 lg:grid-cols-[0.8fr_1.2fr]">
        <aside className="rounded border border-slate-200 bg-white p-5 shadow-soft">
          <div className="flex items-center justify-between gap-3">
            <h2 className="text-lg font-semibold text-slate-950">Programmes</h2>
            <button
              type="button"
              onClick={startNewProgramme}
              className="rounded bg-brand-700 px-4 py-2 text-sm font-semibold text-white transition hover:bg-brand-600"
            >
              New
            </button>
          </div>

          <div className="mt-5 space-y-3">
            {programmes.length === 0 ? (
              <Alert>No programme records found.</Alert>
            ) : (
              programmes.map((programme) => (
                <button
                  key={programme.id}
                  type="button"
                  onClick={() => setSelectedProgrammeId(programme.id)}
                  className={[
                    'w-full rounded border p-4 text-left transition',
                    selectedProgrammeId === programme.id
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50',
                  ].join(' ')}
                >
                  <span className="block text-sm font-semibold text-slate-950">
                    {programme.title}
                  </span>
                  <span className="mt-2 flex flex-wrap gap-2 text-xs text-slate-500">
                    <span>{programme.duration}</span>
                    <span>{formatCurrency(programme.application_fee)}</span>
                    <span
                      className={
                        programme.is_published
                          ? 'font-semibold text-emerald-700'
                          : 'font-semibold text-slate-500'
                      }
                    >
                      {programme.is_published ? 'Published' : 'Unpublished'}
                    </span>
                  </span>
                </button>
              ))
            )}
          </div>
        </aside>

        <form
          onSubmit={handleSubmit}
          className="rounded border border-slate-200 bg-white p-5 shadow-soft"
        >
          <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-lg font-semibold text-slate-950">
                {selectedProgramme ? 'Edit programme' : 'Create programme'}
              </h2>
              <p className="mt-1 text-sm text-slate-500">
                Changes update the programme landing page after saving.
              </p>
            </div>
            <label className="inline-flex items-center gap-3 rounded border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700">
              <input
                type="checkbox"
                checked={formValues.is_published}
                onChange={(event) => updateField('is_published', event.target.checked)}
                className="h-4 w-4 rounded border-slate-300 text-brand-700"
              />
              Published
            </label>
          </div>

          <div className="mt-5 space-y-6">
            {formError ? <Alert tone="error">{formError}</Alert> : null}
            {successMessage ? <Alert tone="success">{successMessage}</Alert> : null}

            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Programme title</span>
                <input
                  type="text"
                  value={formValues.title}
                  onChange={(event) => handleTitleChange(event.target.value)}
                  required
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Slug</span>
                <input
                  type="text"
                  value={formValues.slug}
                  onChange={(event) => updateField('slug', slugify(event.target.value))}
                  required
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Description</span>
              <textarea
                value={formValues.description}
                onChange={(event) => updateField('description', event.target.value)}
                required
                rows={5}
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              />
            </label>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Hero headline</span>
                <input
                  type="text"
                  value={formValues.hero_headline}
                  onChange={(event) => updateField('hero_headline', event.target.value)}
                  required
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Hero subheading</span>
                <textarea
                  value={formValues.hero_subheading}
                  onChange={(event) => updateField('hero_subheading', event.target.value)}
                  required
                  rows={3}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
            </div>

            <div className="grid gap-5 md:grid-cols-2">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Programme overview</span>
                <textarea
                  value={formValues.overview}
                  onChange={(event) => updateField('overview', event.target.value)}
                  required
                  rows={5}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Positioning</span>
                <textarea
                  value={formValues.positioning}
                  onChange={(event) => updateField('positioning', event.target.value)}
                  required
                  rows={5}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
            </div>

            <div className="grid gap-5 md:grid-cols-3">
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Duration</span>
                <input
                  type="text"
                  value={formValues.duration}
                  onChange={(event) => updateField('duration', event.target.value)}
                  required
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                  placeholder="12 months"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Study mode</span>
                <input
                  type="text"
                  value={formValues.study_mode}
                  onChange={(event) => updateField('study_mode', event.target.value)}
                  required
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                  placeholder="Part-time programme"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Application fee</span>
                <input
                  type="number"
                  min="0"
                  value={moneyToNaira(formValues.application_fee)}
                  onChange={(event) => updateField('application_fee', nairaToKobo(event.target.value))}
                  required
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Tuition fee</span>
                <input
                  type="number"
                  min="0"
                  value={moneyToNaira(formValues.tuition_fee)}
                  onChange={(event) => updateField('tuition_fee', nairaToKobo(event.target.value))}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Hero image URL</span>
              <input
                type="url"
                value={formValues.hero_image_url}
                onChange={(event) => updateField('hero_image_url', event.target.value)}
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                placeholder="https://..."
              />
            </label>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Application processing time</span>
              <input
                type="text"
                value={formValues.application_processing_time}
                onChange={(event) => updateField('application_processing_time', event.target.value)}
                required
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              />
            </label>

            <div className="grid gap-5 md:grid-cols-2">
              <TextareaListField
                label="Why choose this programme"
                value={formValues.why_choose}
                onChange={(items) => updateField('why_choose', items)}
              />
              <TextareaListField
                label="Admission requirements"
                value={formValues.admission_requirements}
                onChange={(items) => updateField('admission_requirements', items)}
              />
              <TextareaListField
                label="Target audience"
                value={formValues.target_audience}
                onChange={(items) => updateField('target_audience', items)}
              />
              <TextareaListField
                label="Learning outcomes"
                value={formValues.learning_outcomes}
                onChange={(items) => updateField('learning_outcomes', items)}
              />
              <TextareaListField
                label="Graduation requirements"
                value={formValues.graduation_requirements}
                onChange={(items) => updateField('graduation_requirements', items)}
              />
              <TextareaListField
                label="Career opportunities"
                value={formValues.career_opportunities}
                onChange={(items) => updateField('career_opportunities', items)}
              />
              <TextareaListField
                label="Application process"
                value={formValues.application_process}
                onChange={(items) => updateField('application_process', items)}
              />
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">
                Career/professional value
              </span>
              <textarea
                value={formValues.professional_value}
                onChange={(event) => updateField('professional_value', event.target.value)}
                required
                rows={4}
                className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
              />
            </label>

            <CurriculumEditor
              value={formValues.curriculum_highlights}
              onChange={(items) => updateField('curriculum_highlights', items)}
            />

            <FaqEditor faqs={formValues.faqs} onChange={(faqs) => updateField('faqs', faqs)} />

            <div className="flex flex-wrap gap-3 border-t border-slate-200 pt-5">
              <button
                type="submit"
                disabled={submitting}
                className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save programme'}
              </button>
              {selectedProgramme ? (
                <Link
                  to={`/programmes/${selectedProgramme.slug}`}
                  className="rounded border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
                >
                  View public page
                </Link>
              ) : null}
            </div>
          </div>
        </form>
      </div>
    </PageShell>
  );
}

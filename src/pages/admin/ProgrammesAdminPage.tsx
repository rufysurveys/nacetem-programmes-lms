import type { FormEvent } from 'react';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import {
  BadgeCheck,
  Clock,
  CreditCard,
  GraduationCap,
  HelpCircle,
  MapPinned,
  Trash2,
} from 'lucide-react';
import { PageShell } from '../../components/layout/PageShell';
import { Alert } from '../../components/ui/Alert';
import { LoadingState } from '../../components/ui/LoadingState';
import { useAdminProgrammes } from '../../hooks/useProgrammes';
import { formatCurrency, slugify } from '../../lib/utils/format';
import { createProgramme, deleteProgramme, updateProgramme } from '../../services/programmes.service';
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

function previewText(value: string, fallback: string) {
  return value.trim() || fallback;
}

function previewTuitionFee(value: number) {
  return value > 0 ? formatCurrency(value) : 'To be updated';
}

type ProgrammeLivePreviewProps = {
  values: ProgrammeFormValues;
};

type ProgrammeSaveAction = 'draft' | 'publish';
type AutosaveStatus = 'idle' | 'pending' | 'saving' | 'saved' | 'error';
type SaveProgrammeOptions = {
  silent?: boolean;
};

function ProgrammeLivePreview({ values }: ProgrammeLivePreviewProps) {
  const visibleFaqs = values.faqs.filter(
    (faq) => faq.question.trim().length > 0 || faq.answer.trim().length > 0,
  );
  const applicationFee = formatCurrency(values.application_fee);
  const tuitionFee = previewTuitionFee(values.tuition_fee);

  return (
    <aside className="rounded border border-slate-200 bg-slate-50 p-4 shadow-soft">
      <div className="flex items-start justify-between gap-3">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">
            Live Preview
          </p>
          <h2 className="mt-1 text-lg font-semibold text-slate-950">Public page rendering</h2>
        </div>
        <span
          className={[
            'rounded px-2.5 py-1 text-xs font-semibold',
            values.is_published ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-200 text-slate-700',
          ].join(' ')}
        >
          {values.is_published ? 'Published' : 'Draft'}
        </span>
      </div>

      <div className="mt-4 overflow-hidden rounded border border-slate-200 bg-white">
        <div className="relative min-h-48 overflow-hidden bg-brand-900 px-5 py-6 text-white">
          {values.hero_image_url ? (
            <img
              src={values.hero_image_url}
              alt=""
              className="absolute inset-0 h-full w-full object-cover opacity-25"
            />
          ) : null}
          <div className="absolute inset-0 bg-[linear-gradient(135deg,rgba(6,52,46,0.95),rgba(15,23,42,0.9))]" />
          <div className="relative">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-500">
              NACETEM Professional Programme
            </p>
            <h3 className="mt-3 text-2xl font-bold leading-tight text-white">
              {previewText(values.hero_headline, previewText(values.title, 'Programme title'))}
            </h3>
            <p className="mt-3 text-sm leading-6 text-white/80">
              {previewText(
                values.hero_subheading,
                previewText(values.description, 'Programme summary will appear here.'),
              )}
            </p>
          </div>
        </div>

        <div className="grid gap-3 p-4">
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded border border-slate-200 bg-white p-4">
              <Clock className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Duration
              </p>
              <p className="mt-1 text-sm font-bold text-slate-950">
                {previewText(values.duration, 'Duration TBA')}
              </p>
            </div>
            <div className="rounded border border-slate-200 bg-white p-4">
              <MapPinned className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Study Mode
              </p>
              <p className="mt-1 text-sm font-bold text-slate-950">
                {previewText(values.study_mode, 'Mode TBA')}
              </p>
            </div>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded border border-slate-200 bg-white p-4">
              <CreditCard className="h-5 w-5 text-accent-600" aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Application Fee
              </p>
              <p className="mt-1 text-lg font-bold text-slate-950">{applicationFee}</p>
            </div>
            <div className="rounded border border-slate-200 bg-white p-4">
              <GraduationCap className="h-5 w-5 text-brand-700" aria-hidden="true" />
              <p className="mt-3 text-xs font-semibold uppercase tracking-wide text-slate-500">
                Tuition Fee
              </p>
              <p className="mt-1 text-lg font-bold text-slate-950">{tuitionFee}</p>
            </div>
          </div>

          <div className="rounded border border-brand-100 bg-brand-50 p-4">
            <p className="text-xs font-semibold uppercase tracking-wide text-accent-600">
              Fees & Application Information
            </p>
            <h3 className="mt-2 text-xl font-bold text-brand-900">Apply with clarity.</h3>
            <p className="mt-3 text-sm leading-6 text-brand-900/75">
              {previewText(
                values.application_processing_time,
                'Admissions review timing will appear here.',
              )}{' '}
              LMS access is granted only after admission acceptance, enrollment completion, and
              verified tuition payment.
            </p>
          </div>
        </div>
      </div>

      <section className="mt-4 rounded border border-slate-200 bg-white p-4">
        <div className="mb-4 text-center">
          <HelpCircle className="mx-auto h-7 w-7 text-brand-700" aria-hidden="true" />
          <p className="mt-2 text-xs font-semibold uppercase tracking-wide text-accent-600">FAQ</p>
          <h3 className="mt-1 text-xl font-bold text-slate-950">Questions applicants ask</h3>
        </div>

        {visibleFaqs.length === 0 ? (
          <Alert>No FAQs will be shown on the public page yet.</Alert>
        ) : (
          <div className="divide-y divide-slate-200 rounded border border-slate-200 bg-white">
            {visibleFaqs.map((faq, index) => (
              <details key={`${faq.question}-${index}`} className="group p-4" open={index === 0}>
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4 text-sm font-semibold text-slate-900">
                  {previewText(faq.question, 'FAQ question')}
                  <BadgeCheck className="h-5 w-5 shrink-0 text-brand-700" aria-hidden="true" />
                </summary>
                <p className="mt-3 text-sm leading-6 text-slate-600">
                  {previewText(faq.answer, 'FAQ answer will appear here.')}
                </p>
              </details>
            ))}
          </div>
        )}
      </section>
    </aside>
  );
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
  const [searchParams] = useSearchParams();
  const [selectedProgrammeId, setSelectedProgrammeId] = useState<string | null>(null);
  const [formValues, setFormValues] = useState<ProgrammeFormValues>(emptyProgrammeForm);
  const [submitting, setSubmitting] = useState(false);
  const [deletingProgrammeId, setDeletingProgrammeId] = useState<string | null>(null);
  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [autosaveStatus, setAutosaveStatus] = useState<AutosaveStatus>('idle');
  const [formError, setFormError] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const formValuesRef = useRef(formValues);
  const saveInFlightRef = useRef(false);
  const editSlug = searchParams.get('edit');

  const selectedProgramme = useMemo(
    () => programmes.find((programme) => programme.id === selectedProgrammeId) ?? null,
    [programmes, selectedProgrammeId],
  );

  useEffect(() => {
    formValuesRef.current = formValues;
  }, [formValues]);

  useEffect(() => {
    if (selectedProgramme) {
      setFormValues(toFormValues(selectedProgramme));
      setHasUnsavedChanges(false);
      setAutosaveStatus('idle');
    }
  }, [selectedProgramme]);

  useEffect(() => {
    if (!editSlug || programmes.length === 0) {
      return;
    }

    const programmeToEdit = programmes.find((programme) => programme.slug === editSlug);

    if (programmeToEdit && programmeToEdit.id !== selectedProgrammeId) {
      setSelectedProgrammeId(programmeToEdit.id);
      setFormError(null);
      setSuccessMessage(null);
    }
  }, [editSlug, programmes, selectedProgrammeId]);

  function startNewProgramme() {
    setSelectedProgrammeId(null);
    setFormValues(emptyProgrammeForm);
    setHasUnsavedChanges(false);
    setAutosaveStatus('idle');
    setFormError(null);
    setSuccessMessage(null);
  }

  function updateField<Key extends keyof ProgrammeFormValues>(
    key: Key,
    value: ProgrammeFormValues[Key],
  ) {
    setFormValues((current) => ({ ...current, [key]: value }));
    setHasUnsavedChanges(true);
    setAutosaveStatus('pending');
  }

  function handleTitleChange(title: string) {
    setFormValues((current) => ({
      ...current,
      title,
      slug: current.slug || slugify(title),
    }));
    setHasUnsavedChanges(true);
    setAutosaveStatus('pending');
  }

  const validatePublish = useCallback((values: ProgrammeFormValues) => {
    const requiredFields: Array<[keyof ProgrammeFormValues, string]> = [
      ['title', 'Programme title'],
      ['slug', 'Slug'],
      ['description', 'Description'],
      ['hero_headline', 'Hero headline'],
      ['hero_subheading', 'Hero subheading'],
      ['overview', 'Programme overview'],
      ['positioning', 'Positioning'],
      ['duration', 'Duration'],
      ['study_mode', 'Study mode'],
      ['application_processing_time', 'Application processing time'],
      ['professional_value', 'Career/professional value'],
    ];

    const missingFields = requiredFields
      .filter(([key]) => {
        const value = values[key];
        return typeof value === 'string' && value.trim().length === 0;
      })
      .map(([, label]) => label);

    if (missingFields.length > 0) {
      throw new Error(`Complete these fields before publishing: ${missingFields.join(', ')}.`);
    }
  }, []);

  const saveProgramme = useCallback(async (action: ProgrammeSaveAction, options: SaveProgrammeOptions = {}) => {
    if (saveInFlightRef.current) {
      return;
    }

    const valuesAtSaveStart = formValuesRef.current;
    const snapshotAtSaveStart = JSON.stringify(valuesAtSaveStart);

    saveInFlightRef.current = true;

    if (options.silent) {
      setAutosaveStatus('saving');
    } else {
      setSubmitting(true);
      setFormError(null);
      setSuccessMessage(null);
    }

    try {
      const normalizedSlug = slugify(valuesAtSaveStart.slug || valuesAtSaveStart.title);
      const normalizedTitle = valuesAtSaveStart.title.trim();

      if (!normalizedTitle) {
        throw new Error('Programme title is required to save a draft.');
      }

      if (!normalizedSlug) {
        throw new Error('Programme slug is required.');
      }

      const valuesToSave: ProgrammeFormValues = {
        ...valuesAtSaveStart,
        slug: normalizedSlug,
        is_published: action === 'publish',
      };

      if (action === 'publish') {
        validatePublish(valuesToSave);
      }

      const completeFaqs = valuesAtSaveStart.faqs.filter(
        (faq) => faq.question.trim().length > 0 && faq.answer.trim().length > 0,
      );

      const payload = {
        ...valuesToSave,
        faqs: action === 'publish' ? completeFaqs : valuesAtSaveStart.faqs,
      };
      const savedProgramme = selectedProgrammeId
        ? await updateProgramme(selectedProgrammeId, payload)
        : await createProgramme(payload);

      await refresh();
      setSelectedProgrammeId(savedProgramme.id);

      if (JSON.stringify(formValuesRef.current) === snapshotAtSaveStart) {
        setFormValues(toFormValues(savedProgramme));
        setHasUnsavedChanges(false);
        setAutosaveStatus(options.silent ? 'saved' : 'idle');
      } else if (options.silent) {
        setAutosaveStatus('pending');
      }

      if (!options.silent) {
        setSuccessMessage(
          action === 'publish' ? 'Programme published successfully.' : 'Draft saved successfully.',
        );
      }
    } catch (saveError) {
      if (options.silent) {
        setAutosaveStatus('error');
      } else {
        setFormError(saveError instanceof Error ? saveError.message : 'Unable to save programme.');
      }
    } finally {
      saveInFlightRef.current = false;

      if (!options.silent) {
        setSubmitting(false);
      }
    }
  }, [refresh, selectedProgrammeId, validatePublish]);

  function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void saveProgramme('draft');
  }

  async function handleDeleteProgramme(programme: Programme) {
    const confirmed = window.confirm(
      `Delete "${programme.title}"? This cannot be undone. If the programme has applications, LMS courses, or enrollments attached, the database may block the delete.`,
    );

    if (!confirmed) {
      return;
    }

    setDeletingProgrammeId(programme.id);
    setFormError(null);
    setSuccessMessage(null);

    try {
      await deleteProgramme(programme.id);
      await refresh();

      if (selectedProgrammeId === programme.id) {
        setSelectedProgrammeId(null);
        setFormValues(emptyProgrammeForm);
        setHasUnsavedChanges(false);
        setAutosaveStatus('idle');
      }

      setSuccessMessage('Programme deleted successfully.');
    } catch (deleteError) {
      setFormError(
        deleteError instanceof Error ? deleteError.message : 'Unable to delete programme.',
      );
    } finally {
      setDeletingProgrammeId(null);
    }
  }

  const autosaveLabel = useMemo(() => {
    if (formValues.is_published) {
      return 'Autosave pauses on published records';
    }

    if (!formValues.title.trim()) {
      return 'Enter a title to autosave a draft';
    }

    if (autosaveStatus === 'pending') {
      return 'Draft changes pending...';
    }

    if (autosaveStatus === 'saving') {
      return 'Autosaving draft...';
    }

    if (autosaveStatus === 'saved') {
      return 'Draft autosaved';
    }

    if (autosaveStatus === 'error') {
      return 'Autosave failed. Use Save draft.';
    }

    return 'Draft autosave is ready';
  }, [autosaveStatus, formValues.is_published, formValues.title]);

  useEffect(() => {
    if (!hasUnsavedChanges || formValues.is_published || !formValues.title.trim()) {
      return;
    }

    const autosaveTimer = window.setTimeout(() => {
      void saveProgramme('draft', { silent: true });
    }, 1500);

    return () => {
      window.clearTimeout(autosaveTimer);
    };
  }, [formValues, hasUnsavedChanges, saveProgramme]);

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

      <div className="mt-6 grid gap-8 lg:grid-cols-[0.72fr_1.8fr]">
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
                <div
                  key={programme.id}
                  className={[
                    'flex items-stretch gap-2 rounded border p-2 transition',
                    selectedProgrammeId === programme.id
                      ? 'border-brand-600 bg-brand-50'
                      : 'border-slate-200 bg-white hover:border-brand-200 hover:bg-slate-50',
                  ].join(' ')}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedProgrammeId(programme.id)}
                    className="min-w-0 flex-1 rounded px-2 py-2 text-left"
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
                  {!programme.is_published ? (
                    <button
                      type="button"
                      onClick={() => void handleDeleteProgramme(programme)}
                      disabled={deletingProgrammeId === programme.id}
                      title={`Delete draft ${programme.title}`}
                      aria-label={`Delete draft ${programme.title}`}
                      className="inline-flex h-10 shrink-0 items-center justify-center gap-2 self-center rounded border border-red-200 px-3 text-xs font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      <Trash2
                        className="h-4 w-4"
                        aria-hidden="true"
                      />
                      <span className="hidden xl:inline">Delete</span>
                    </button>
                  ) : null}
                </div>
              ))
            )}
          </div>
        </aside>

        <div className="grid min-w-0 gap-6">
          <form
            onSubmit={handleSubmit}
            className="min-w-0 rounded border border-slate-200 bg-white p-5 shadow-soft"
          >
            <div className="flex flex-col gap-3 border-b border-slate-200 pb-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <h2 className="text-lg font-semibold text-slate-950">
                  {selectedProgramme ? 'Edit programme' : 'Create programme'}
                </h2>
                <p className="mt-1 text-sm text-slate-500">
                  Changes appear in the live preview immediately, then update the public page after
                  saving.
                </p>
                <p
                  className={[
                    'mt-2 text-xs font-semibold',
                    autosaveStatus === 'error' ? 'text-red-700' : 'text-slate-500',
                  ].join(' ')}
                >
                  {autosaveLabel}
                </p>
              </div>
              <span
                className={[
                  'inline-flex items-center rounded px-3 py-2 text-sm font-semibold',
                  formValues.is_published
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-100 text-slate-700',
                ].join(' ')}
              >
                {formValues.is_published ? 'Published' : 'Draft'}
              </span>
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
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Slug</span>
                <input
                  type="text"
                  value={formValues.slug}
                  onChange={(event) => updateField('slug', slugify(event.target.value))}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
            </div>

            <label className="block">
              <span className="text-sm font-semibold text-slate-700">Description</span>
              <textarea
                value={formValues.description}
                onChange={(event) => updateField('description', event.target.value)}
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
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Hero subheading</span>
                <textarea
                  value={formValues.hero_subheading}
                  onChange={(event) => updateField('hero_subheading', event.target.value)}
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
                  rows={5}
                  className="mt-2 w-full rounded border border-slate-300 px-4 py-3 text-sm outline-none transition focus:border-brand-600 focus:ring-4 focus:ring-brand-100"
                />
              </label>
              <label className="block">
                <span className="text-sm font-semibold text-slate-700">Positioning</span>
                <textarea
                  value={formValues.positioning}
                  onChange={(event) => updateField('positioning', event.target.value)}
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
                type="button"
                onClick={() => void saveProgramme('draft')}
                disabled={submitting}
                className="rounded border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Save draft'}
              </button>
              <button
                type="button"
                onClick={() => void saveProgramme('publish')}
                disabled={submitting}
                className="rounded bg-brand-700 px-5 py-3 text-sm font-semibold text-white transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {submitting ? 'Saving...' : 'Publish'}
              </button>
              {selectedProgramme && !selectedProgramme.is_published ? (
                <button
                  type="button"
                  onClick={() => void handleDeleteProgramme(selectedProgramme)}
                  disabled={deletingProgrammeId === selectedProgramme.id}
                  className="inline-flex items-center gap-2 rounded border border-red-200 px-5 py-3 text-sm font-semibold text-red-700 transition hover:bg-red-50 disabled:cursor-not-allowed disabled:opacity-50"
                >
                  <Trash2 className="h-4 w-4" aria-hidden="true" />
                  Delete draft
                </button>
              ) : null}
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

          <ProgrammeLivePreview values={formValues} />
        </div>
      </div>
    </PageShell>
  );
}

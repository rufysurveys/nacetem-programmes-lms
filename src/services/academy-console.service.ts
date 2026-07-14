import { getPublishedProgrammes } from './programmes.service';

export type AcademyConsoleOptionKey = 'review' | 'tuition' | 'courses';
export type AcademyConsoleMetricTone = 'emerald' | 'amber' | 'cyan';

export type AcademyConsoleMetric = {
  label: string;
  value: string;
  progress: number;
  tone: AcademyConsoleMetricTone;
};

export type AcademyConsoleData = {
  title: string;
  summary: string;
  metrics: AcademyConsoleMetric[];
};

const nairaFormatter = new Intl.NumberFormat('en-NG', {
  style: 'currency',
  currency: 'NGN',
  maximumFractionDigits: 0,
});

function formatCount(value: number) {
  return new Intl.NumberFormat('en-NG').format(value);
}

function formatNaira(value: number) {
  return nairaFormatter.format(value);
}

function average(values: number[]) {
  if (values.length === 0) {
    return 0;
  }

  return values.reduce((sum, value) => sum + value, 0) / values.length;
}

function progressFromCount(count: number, target: number) {
  return Math.min(Math.round((count / target) * 100), 100);
}

export async function getAcademyConsoleData(
  option: AcademyConsoleOptionKey,
): Promise<AcademyConsoleData> {
  const programmes = await getPublishedProgrammes();
  const programmeCount = programmes.length;
  const applicationFees = programmes
    .map((programme) => programme.application_fee)
    .filter((fee) => fee > 0);
  const tuitionFees = programmes.map((programme) => programme.tuition_fee).filter((fee) => fee > 0);
  const processingTimes = Array.from(
    new Set(
      programmes
        .map((programme) => programme.application_processing_time.trim())
        .filter(Boolean),
    ),
  );
  const learningOutcomeCount = programmes.reduce(
    (sum, programme) => sum + programme.learning_outcomes.length,
    0,
  );
  const curriculumSectionCount = programmes.reduce(
    (sum, programme) => sum + programme.curriculum_highlights.length,
    0,
  );

  if (option === 'review') {
    return {
      title: 'Admissions review',
      summary: `${formatCount(programmeCount)} published programme(s) currently accept applications.`,
      metrics: [
        {
          label: 'Published programmes',
          value: formatCount(programmeCount),
          progress: progressFromCount(programmeCount, 6),
          tone: 'emerald',
        },
        {
          label: 'Review window',
          value: processingTimes[0] ?? 'Set in admin',
          progress: processingTimes.length > 0 ? 75 : 25,
          tone: 'amber',
        },
        {
          label: 'Avg. application fee',
          value: applicationFees.length > 0 ? formatNaira(average(applicationFees)) : 'Set per programme',
          progress: applicationFees.length > 0 ? 100 : 35,
          tone: 'cyan',
        },
      ],
    };
  }

  if (option === 'tuition') {
    return {
      title: 'Tuition verification',
      summary: 'Tuition guidance is pulled from published programme fee records.',
      metrics: [
        {
          label: 'Programmes priced',
          value: formatCount(tuitionFees.length),
          progress: programmeCount > 0 ? progressFromCount(tuitionFees.length, programmeCount) : 0,
          tone: 'emerald',
        },
        {
          label: 'Lowest tuition',
          value: tuitionFees.length > 0 ? formatNaira(Math.min(...tuitionFees)) : 'Pending',
          progress: tuitionFees.length > 0 ? 70 : 20,
          tone: 'amber',
        },
        {
          label: 'Highest tuition',
          value: tuitionFees.length > 0 ? formatNaira(Math.max(...tuitionFees)) : 'Pending',
          progress: tuitionFees.length > 0 ? 90 : 20,
          tone: 'cyan',
        },
      ],
    };
  }

  return {
    title: 'Learning pathways',
    summary: 'Course readiness is derived from published programme curriculum records.',
    metrics: [
      {
        label: 'Programmes live',
        value: formatCount(programmeCount),
        progress: progressFromCount(programmeCount, 6),
        tone: 'emerald',
      },
      {
        label: 'Learning outcomes',
        value: formatCount(learningOutcomeCount),
        progress: progressFromCount(learningOutcomeCount, 24),
        tone: 'amber',
      },
      {
        label: 'Curriculum sections',
        value: formatCount(curriculumSectionCount),
        progress: progressFromCount(curriculumSectionCount, 18),
        tone: 'cyan',
      },
    ],
  };
}

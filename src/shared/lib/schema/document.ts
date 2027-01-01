import { recordShape } from './record';
import { z } from './zod';

export const SUBJECT_KEYS = [
  'quran',
  'islamic',
  'arabic',
  'mathematics',
  'science',
  'physics',
  'chemistry',
  'biology',
  'english',
  'french',
  'socialStudies',
  'history',
  'geography',
  'computing',
  'art',
  'physicalEducation',
  'lifeSkills',
  'other',
] as const;

export const DESIGN_KEYS = [
  'official',
  'classic',
  'modern',
  'calm',
  'islamic',
  'playful',
  'inkSaver',
  'largePrint',
] as const;

export const DesignKeySchema = z.enum(DESIGN_KEYS);

const PageSettingsSchema = z.object({
  fontScale: z.enum(['normal', 'large', 'extraLarge']).default('normal'),
  margins: z.enum(['narrow', 'normal', 'wide']).default('normal'),
  hasHeader: z.boolean().default(true),
});

export const TITLE_MAX_LENGTH = 200;

const shortText = z.string().trim().max(200).default('');
const longText = z.string().max(5000).default('');

/** The parts of a lesson, in the order they are written and printed. */
export const LESSON_PART_NAMES = [
  'objectives',
  'aids',
  'warmUp',
  'procedures',
  'assessment',
  'homework',
] as const;

export type LessonPartName = (typeof LESSON_PART_NAMES)[number];

const lessonPart = z.string().max(20_000).default('');

const documentShape = {
  title: z.string().trim().min(1).max(TITLE_MAX_LENGTH),
  subjectKey: z.enum(SUBJECT_KEYS).default('other'),
  /** Subject name when subjectKey is "other". */
  customSubject: shortText,
  gradeLabel: shortText,
  designKey: DesignKeySchema.default('official'),
  pageSettings: PageSettingsSchema.prefault({}),
};

const LessonPlanInputSchema = z.object({
  ...documentShape,
  kind: z.literal('lessonPlan'),
  details: z
    .object({
      unitTitle: shortText,
      lessonDate: z.iso.date().nullable().default(null),
      periodCount: z.int().min(1).max(50).default(1),
      objectives: lessonPart,
      aids: lessonPart,
      warmUp: lessonPart,
      procedures: lessonPart,
      assessment: lessonPart,
      homework: lessonPart,
    })
    .prefault({}),
});

const ExamInputSchema = z.object({
  ...documentShape,
  kind: z.literal('exam'),
  details: z
    .object({
      examDate: z.iso.date().nullable().default(null),
      durationMinutes: z.int().min(1).max(600).nullable().default(null),
      instructions: longText,
    })
    .prefault({}),
});

const WorksheetInputSchema = z.object({
  ...documentShape,
  kind: z.literal('worksheet'),
  details: z.object({ instructions: longText }).prefault({}),
});

const BookInputSchema = z.object({
  ...documentShape,
  kind: z.literal('book'),
  details: z
    .object({ subtitle: shortText, authorName: shortText, edition: shortText })
    .prefault({}),
});

const SummaryInputSchema = z.object({
  ...documentShape,
  kind: z.literal('summary'),
  details: z.object({}).prefault({}),
});

const FreeformInputSchema = z.object({
  ...documentShape,
  kind: z.literal('freeform'),
  details: z.object({}).prefault({}),
});

export const DocumentInputSchema = z.discriminatedUnion('kind', [
  LessonPlanInputSchema,
  ExamInputSchema,
  WorksheetInputSchema,
  BookInputSchema,
  SummaryInputSchema,
  FreeformInputSchema,
]);

export const DocumentSchema = z.discriminatedUnion('kind', [
  LessonPlanInputSchema.extend(recordShape),
  ExamInputSchema.extend(recordShape),
  WorksheetInputSchema.extend(recordShape),
  BookInputSchema.extend(recordShape),
  SummaryInputSchema.extend(recordShape),
  FreeformInputSchema.extend(recordShape),
]);

/** What a caller must provide; fields with defaults are optional. */
export type DocumentInput = z.input<typeof DocumentInputSchema>;
export type DocumentRecord = z.output<typeof DocumentSchema>;
/** How the document looks on paper. */
export type DocumentLook = Pick<DocumentRecord, 'designKey' | 'pageSettings'>;
export type DesignKey = DocumentRecord['designKey'];
export type LessonPlanRecord = Extract<DocumentRecord, { kind: 'lessonPlan' }>;
export type LessonParts = Pick<LessonPlanRecord['details'], LessonPartName>;
export type DocumentKind = DocumentRecord['kind'];
export type SubjectKey = (typeof SUBJECT_KEYS)[number];

import { IdSchema, recordShape } from './record';
import { z } from './zod';

// Texts may be empty because unfinished work is saved automatically. The check before export
// reports what is missing.
const text = z.string().max(20_000);
const textList = z.array(text).max(200);
const marks = z.number().min(0).max(1000);
const lineCount = z.int().min(0).max(60);
const languageCode = z.string().regex(/^[a-z]{2,3}$/);

const generalContents = [
  z.object({ type: z.literal('heading'), text, level: z.union([z.literal(1), z.literal(2)]) }),
  z.object({ type: z.literal('paragraph'), text }),
  z.object({ type: z.literal('list'), items: textList, isOrdered: z.boolean() }),
  z.object({
    type: z.literal('table'),
    rows: z.array(textList).max(200),
    hasHeaderRow: z.boolean(),
  }),
  z.object({ type: z.literal('image'), assetId: IdSchema, caption: text }),
  z.object({
    type: z.literal('callout'),
    tone: z.enum(['note', 'definition', 'warning']),
    title: text,
    text,
  }),
  z.object({ type: z.literal('answerSpace'), lineCount }),
  z.object({ type: z.literal('pageBreak') }),
] as const;

const questionContents = [
  z.object({
    type: z.literal('multipleChoice'),
    prompt: text,
    options: textList,
    correctOptionIndex: z.int().min(0).nullable(),
    marks,
  }),
  z.object({
    type: z.literal('trueFalse'),
    statement: text,
    isTrue: z.boolean().nullable(),
    marks,
  }),
  z.object({ type: z.literal('fillBlank'), text, answers: textList, marks }),
  z.object({
    type: z.literal('matching'),
    prompt: text,
    pairs: z.array(z.object({ left: text, right: text })).max(50),
    marks,
  }),
  /** Items are stored in their correct order. */
  z.object({ type: z.literal('ordering'), prompt: text, items: textList, marks }),
  z.object({ type: z.literal('essay'), prompt: text, modelAnswer: text, lineCount, marks }),
  /** The questions about a passage are the blocks that follow it. */
  z.object({ type: z.literal('passage'), title: text, text }),
] as const;

const subjectContents = [
  z.object({
    type: z.literal('quranVerses'),
    surahNumber: z.int().min(1).max(114),
    firstAyah: z.int().min(1).max(286),
    lastAyah: z.int().min(1).max(286),
  }),
  z.object({ type: z.literal('hadith'), text, narrator: text, source: text }),
  z.object({
    type: z.literal('poetry'),
    poet: text,
    verses: z.array(z.object({ firstHalf: text, secondHalf: text })).max(200),
  }),
  z.object({
    type: z.literal('grammarAnalysis'),
    rows: z.array(z.object({ word: text, analysis: text })).max(200),
  }),
  z.object({
    type: z.literal('equation'),
    notation: z.enum(['mathematics', 'chemistry']),
    expression: text,
  }),
  z.object({ type: z.literal('solutionSteps'), problem: text, steps: textList, answer: text }),
  z.object({
    type: z.literal('experiment'),
    title: text,
    materials: textList,
    steps: textList,
    observation: text,
    conclusion: text,
  }),
  z.object({ type: z.literal('foreignText'), languageCode, text }),
  z.object({
    type: z.literal('vocabulary'),
    languageCode,
    entries: z.array(z.object({ term: text, meaning: text })).max(200),
  }),
  z.object({
    type: z.literal('timeline'),
    events: z.array(z.object({ date: text, description: text })).max(100),
  }),
  z.object({ type: z.literal('code'), languageName: text, code: text }),
] as const;

export const BlockContentSchema = z.discriminatedUnion('type', [
  ...generalContents,
  ...questionContents,
  ...subjectContents,
]);

export const BlockSchema = z.object({
  ...recordShape,
  documentId: IdSchema,
  sectionId: IdSchema,
  position: z.int().min(0),
  content: BlockContentSchema,
});

export type BlockContent = z.output<typeof BlockContentSchema>;
export type BlockRecord = z.output<typeof BlockSchema>;

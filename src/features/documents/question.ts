import type { BlockContent, BlockRecord } from '@/shared/lib/schema';

export const QUESTION_TYPES = [
  'multipleChoice',
  'trueFalse',
  'fillBlank',
  'matching',
  'ordering',
  'essay',
] as const satisfies BlockContent['type'][];

export type QuestionType = (typeof QUESTION_TYPES)[number];
export type QuestionContent = Extract<BlockContent, { type: QuestionType }>;

const ARABIC_LETTERS = 'أبجدهوزحطيكلمنسعفصقرشتثخذضظغ';
const LATIN_LETTERS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';

// Three dots or more, the single character for them, or two underscores or more.
const BLANK_PATTERN = /\.{3,}|…+|_{2,}/;

export function isQuestion(content: BlockContent): content is QuestionContent {
  return QUESTION_TYPES.some((type) => type === content.type);
}

/** Sum of the marks of the given blocks, without the rounding noise of fractions such as 0.1. */
export function marksTotal(blocks: Pick<BlockRecord, 'content'>[]): number {
  const total = blocks.reduce(
    (sum, { content }) => sum + (isQuestion(content) ? content.marks : 0),
    0,
  );
  return Math.round(total * 100) / 100;
}

/** An empty question like the given one: same type, marks and size. */
export function similarQuestionCreate(content: QuestionContent): QuestionContent {
  switch (content.type) {
    case 'multipleChoice':
      return {
        ...content,
        prompt: '',
        options: content.options.map(() => ''),
        correctOptionIndex: null,
      };
    case 'trueFalse':
      return { ...content, statement: '', isTrue: null };
    case 'fillBlank':
      return { ...content, text: '', answers: [] };
    case 'matching':
      return { ...content, prompt: '', pairs: content.pairs.map(() => ({ left: '', right: '' })) };
    case 'ordering':
      return { ...content, prompt: '', items: [] };
    case 'essay':
      return { ...content, prompt: '', modelAnswer: '' };
  }
}

/** The name of an option on paper and in the editor: أ، ب، ج or A, B, C. */
export function optionLetter(index: number, isLatin = false): string {
  return (isLatin ? LATIN_LETTERS : ARABIC_LETTERS).charAt(index);
}

/** The texts around the blanks, so there is always one text more than there are blanks. */
export function blankSplit(text: string): string[] {
  return text.split(BLANK_PATTERN);
}

export function blankCount(text: string): number {
  return blankSplit(text).length - 1;
}

/** True when the answer key can be written. Essays need no model answer. */
export function hasAnswer(content: QuestionContent): boolean {
  switch (content.type) {
    case 'multipleChoice':
      return content.correctOptionIndex !== null;
    case 'trueFalse':
      return content.isTrue !== null;
    case 'fillBlank':
      return content.answers.length >= blankCount(content.text);
    default:
      return true;
  }
}

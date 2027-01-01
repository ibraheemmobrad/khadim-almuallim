import type { ComponentType } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { BlockContent, BlockRecord } from '@/shared/lib/schema';
import {
  AnswerSpaceIcon,
  CalloutIcon,
  CodeIcon,
  EquationIcon,
  EssayIcon,
  ExperimentIcon,
  FillBlankIcon,
  ForeignTextIcon,
  GrammarIcon,
  HadithIcon,
  HeadingIcon,
  ImageIcon,
  ListIcon,
  MatchingIcon,
  MultipleChoiceIcon,
  OrderingIcon,
  PageBreakIcon,
  ParagraphIcon,
  PassageIcon,
  PoetryIcon,
  QuranIcon,
  StepsIcon,
  TableIcon,
  TimelineIcon,
  TrueFalseIcon,
  VocabularyIcon,
} from '@/shared/ui';
import { ayahRangeText } from '@/features/quran';
import { isQuestion, QUESTION_TYPES } from './question';
import { tableColumnCount } from './table';

/** Block types that have an editor. */
export const GENERAL_TYPES = [
  'paragraph',
  'heading',
  'list',
  'table',
  'image',
  'callout',
  'answerSpace',
  'pageBreak',
] as const satisfies BlockContent['type'][];

/** A passage is listed with the questions that are asked about it, but is not a question itself. */
export const EXERCISE_TYPES = [
  ...QUESTION_TYPES,
  'passage',
] as const satisfies BlockContent['type'][];

export const HUMANITIES_TYPES = [
  'quranVerses',
  'hadith',
  'poetry',
  'grammarAnalysis',
  'timeline',
] as const satisfies BlockContent['type'][];

export const SCIENCE_TYPES = [
  'equation',
  'solutionSteps',
  'experiment',
  'code',
] as const satisfies BlockContent['type'][];

export const LANGUAGE_TYPES = [
  'vocabulary',
  'foreignText',
] as const satisfies BlockContent['type'][];

const SUBJECT_TYPES = [...HUMANITIES_TYPES, ...SCIENCE_TYPES, ...LANGUAGE_TYPES] as const;

export const BLOCK_TYPES = [...GENERAL_TYPES, ...EXERCISE_TYPES, ...SUBJECT_TYPES] as const;

export type SubjectType = (typeof SUBJECT_TYPES)[number];

export type BlockType = (typeof BLOCK_TYPES)[number];
export type EditableContent = Extract<BlockContent, { type: BlockType }>;

export const BLOCK_ICONS: Record<BlockType, ComponentType> = {
  paragraph: ParagraphIcon,
  heading: HeadingIcon,
  list: ListIcon,
  table: TableIcon,
  image: ImageIcon,
  callout: CalloutIcon,
  answerSpace: AnswerSpaceIcon,
  pageBreak: PageBreakIcon,
  multipleChoice: MultipleChoiceIcon,
  trueFalse: TrueFalseIcon,
  fillBlank: FillBlankIcon,
  matching: MatchingIcon,
  ordering: OrderingIcon,
  essay: EssayIcon,
  passage: PassageIcon,
  quranVerses: QuranIcon,
  equation: EquationIcon,
  poetry: PoetryIcon,
  hadith: HadithIcon,
  grammarAnalysis: GrammarIcon,
  solutionSteps: StepsIcon,
  experiment: ExperimentIcon,
  vocabulary: VocabularyIcon,
  foreignText: ForeignTextIcon,
  timeline: TimelineIcon,
  code: CodeIcon,
};

/** Content of a new block. Images are missing because they need a file and a description first. */
export const NEW_CONTENT: {
  [Type in Exclude<BlockType, 'image'>]: Extract<EditableContent, { type: Type }>;
} = {
  paragraph: { type: 'paragraph', text: '' },
  heading: { type: 'heading', text: '', level: 1 },
  list: { type: 'list', items: [], isOrdered: false },
  table: {
    type: 'table',
    rows: [
      ['', ''],
      ['', ''],
    ],
    hasHeaderRow: true,
  },
  callout: { type: 'callout', tone: 'note', title: '', text: '' },
  answerSpace: { type: 'answerSpace', lineCount: 4 },
  pageBreak: { type: 'pageBreak' },
  multipleChoice: {
    type: 'multipleChoice',
    prompt: '',
    options: ['', '', '', ''],
    correctOptionIndex: null,
    marks: 0,
  },
  trueFalse: { type: 'trueFalse', statement: '', isTrue: null, marks: 0 },
  fillBlank: { type: 'fillBlank', text: '', answers: [], marks: 0 },
  matching: {
    type: 'matching',
    prompt: '',
    pairs: [
      { left: '', right: '' },
      { left: '', right: '' },
      { left: '', right: '' },
    ],
    marks: 0,
  },
  ordering: { type: 'ordering', prompt: '', items: [], marks: 0 },
  essay: { type: 'essay', prompt: '', modelAnswer: '', lineCount: 4, marks: 0 },
  passage: { type: 'passage', title: '', text: '' },
  quranVerses: { type: 'quranVerses', surahNumber: 1, firstAyah: 1, lastAyah: 1 },
  equation: { type: 'equation', notation: 'mathematics', expression: '' },
  poetry: { type: 'poetry', poet: '', verses: [] },
  hadith: { type: 'hadith', text: '', narrator: '', source: '' },
  grammarAnalysis: { type: 'grammarAnalysis', rows: [] },
  solutionSteps: { type: 'solutionSteps', problem: '', steps: [], answer: '' },
  experiment: {
    type: 'experiment',
    title: '',
    materials: [],
    steps: [],
    observation: '',
    conclusion: '',
  },
  vocabulary: { type: 'vocabulary', languageCode: 'en', entries: [] },
  foreignText: { type: 'foreignText', languageCode: 'en', text: '' },
  timeline: { type: 'timeline', events: [] },
  code: { type: 'code', languageName: '', code: '' },
};

export function isEditableContent(content: BlockContent): content is EditableContent {
  return BLOCK_TYPES.some((type) => type === content.type);
}

/** True for texts that were added but never written. Tables may be left blank for students. */
export function isBlankText(content: EditableContent): boolean {
  return (
    !['table', 'image', 'answerSpace', 'pageBreak'].includes(content.type) &&
    blockSummaryText(content) === ''
  );
}

/** Numbers of the written questions, by block id. The editor and the paper count alike. */
export function questionNumbers(blocks: BlockRecord[]): Map<string, number> {
  const written = blocks.filter(
    ({ content }) => isQuestion(content) && isEditableContent(content) && !isBlankText(content),
  );
  return new Map(written.map(({ id }, index) => [id, index + 1]));
}

function joinTexts(texts: string[]): string {
  return texts.filter((text) => text.trim() !== '').join('، ');
}

/** The block's text in short, for the document's outline. Empty when nothing is written yet. */
export function blockSummaryText(content: EditableContent): string {
  switch (content.type) {
    case 'paragraph':
    case 'heading':
      return content.text.trim();
    case 'list':
      return joinTexts(content.items);
    case 'table': {
      const cells = joinTexts(content.rows.flat());
      if (cells === '') return '';
      const size = t('blocks.tableSummary', {
        rows: formatNumber(content.rows.length),
        columns: formatNumber(tableColumnCount(content.rows)),
      });
      return `${size}: ${cells}`;
    }
    case 'callout':
      return joinTexts([content.title, content.text]);
    case 'answerSpace':
      return t('blocks.answerSummary', { count: formatNumber(content.lineCount) });
    case 'image':
      return content.caption.trim();
    case 'pageBreak':
      return '';
    case 'multipleChoice':
      return content.prompt.trim() || joinTexts(content.options);
    case 'trueFalse':
      return content.statement.trim();
    case 'fillBlank':
      return content.text.trim();
    case 'matching':
      return (
        content.prompt.trim() || joinTexts(content.pairs.flatMap((pair) => Object.values(pair)))
      );
    case 'ordering':
      return content.prompt.trim() || joinTexts(content.items);
    case 'essay':
      return content.prompt.trim();
    case 'passage':
      return joinTexts([content.title, content.text]);
    case 'quranVerses':
      return ayahRangeText(content);
    case 'equation':
      return content.expression.trim();
    case 'poetry':
      return joinTexts(content.verses.flatMap((verse) => Object.values(verse)));
    case 'hadith':
    case 'foreignText':
      return content.text.trim();
    case 'grammarAnalysis':
      return joinTexts(content.rows.flatMap(({ word, analysis }) => [word, analysis]));
    case 'solutionSteps':
      return joinTexts([content.problem, ...content.steps, content.answer]);
    case 'experiment': {
      const { title, materials, steps, observation, conclusion } = content;
      return joinTexts([title, ...materials, ...steps, observation, conclusion]);
    }
    case 'vocabulary':
      return joinTexts(content.entries.flatMap(({ term, meaning }) => [term, meaning]));
    case 'timeline':
      return joinTexts(content.events.flatMap(({ date, description }) => [date, description]));
    case 'code':
      return content.code.trim();
  }
}

import { expect, test } from 'vitest';
import { questionNumbers } from '@/features/documents/block-catalog';
import {
  blankCount,
  blankSplit,
  marksTotal,
  similarQuestionCreate,
} from '@/features/documents/question';
import { answerKeyBlocks, instructedType, paperBlocks } from '@/features/paper/paper-blocks';
import { paperCheck } from '@/features/paper/paper-check';
import { paperFormatCreate } from '@/features/paper/paper-format';
import {
  answerText,
  matchingColumns,
  optionColumnCount,
  printedOptions,
} from '@/features/paper/question-parts';
import { shuffledIndexes } from '@/features/paper/shuffle';
import { isLatinText } from '@/features/paper/text-direction';
import {
  BlockSchema,
  recordStampCreate,
  type BlockContent,
  type BlockRecord,
} from '@/shared/lib/schema';
import { decimalNumberParse } from '@/shared/lib/typed-number';

const SECTION = { documentId: crypto.randomUUID(), sectionId: crypto.randomUUID() };
const FORMAT = paperFormatCreate({ numeralSystem: 'arab', calendarSystem: 'hijri' });
const ID = 'a-question';

function blocksOf(...contents: BlockContent[]): BlockRecord[] {
  return contents.map((content, position) =>
    BlockSchema.parse({ ...recordStampCreate(), ...SECTION, position, content }),
  );
}

const choice = {
  type: 'multipleChoice',
  prompt: 'ما عاصمة مصر؟',
  options: ['', 'القاهرة', 'الرباط', ''],
  correctOptionIndex: 1,
  marks: 2,
} satisfies BlockContent;
const statement = { type: 'trueFalse', statement: 'الماء سائل', isTrue: true, marks: 0.1 } as const;
const blank = {
  type: 'fillBlank',
  text: 'الشمس ... والقمر ...',
  answers: ['نجم', 'تابع'],
  marks: 0.2,
} satisfies BlockContent;
const matching = {
  type: 'matching',
  prompt: '',
  pairs: [
    { left: 'مصر', right: 'القاهرة' },
    { left: 'المغرب', right: 'الرباط' },
    { left: 'العراق', right: 'بغداد' },
  ],
  marks: 3,
} satisfies BlockContent;
const ordering = {
  type: 'ordering',
  prompt: '',
  items: ['أول', 'ثان'],
  marks: 1,
} satisfies BlockContent;
const essay = {
  type: 'essay',
  prompt: 'اشرح',
  modelAnswer: '',
  lineCount: 3,
  marks: 4,
} satisfies BlockContent;
const heading = { type: 'heading', text: 'السؤال الأول', level: 1 } as const;
const paragraph = { type: 'paragraph', text: 'نص' } as const;

test('reads typed marks with any digits and separators', () => {
  expect(['2', '٢', '2.5', '٢٫٥', '٢،٥', ''].map(decimalNumberParse)).toEqual([
    2,
    2,
    2.5,
    2.5,
    2.5,
    null,
  ]);
  expect(decimalNumberParse('اثنان')).toBeNaN();
  expect(decimalNumberParse('-1')).toBeNaN();
});

test('numbers written questions only, and adds their marks', () => {
  const blocks = blocksOf(heading, choice, { ...essay, prompt: ' ' }, statement, blank);
  expect([...questionNumbers(blocks).values()]).toEqual([1, 2, 3]);
  expect(questionNumbers(blocks).get(blocks[3]?.id ?? '')).toBe(2);
  expect(marksTotal(blocksOf(statement, blank))).toBe(0.3);
});

test('a similar question keeps the size and marks but none of the text', () => {
  expect(similarQuestionCreate(choice)).toEqual({
    ...choice,
    prompt: '',
    options: ['', '', '', ''],
    correctOptionIndex: null,
  });
  expect(similarQuestionCreate(matching)).toMatchObject({ marks: 3, pairs: { length: 3 } });
  expect(similarQuestionCreate(blank)).toMatchObject({ text: '', answers: [] });
});

test('finds blanks however they are typed', () => {
  expect(['أ ... ب', 'أ …… ب', 'أ ____ ب', 'أ ........ ب'].map(blankCount)).toEqual([1, 1, 1, 1]);
  expect(blankCount('جملة عادية.. انتهت.')).toBe(0);
  expect(blankSplit('... نهاية')).toEqual(['', ' نهاية']);
});

test('letters the written options again without gaps', () => {
  const options = printedOptions(choice);
  expect(options).toEqual([
    { letter: 'أ', text: 'القاهرة', isCorrect: true },
    { letter: 'ب', text: 'الرباط', isCorrect: false },
  ]);
  expect(optionColumnCount(options)).toBe(4);
  expect(printedOptions({ ...choice, prompt: 'Capital of Egypt?' })[0]?.letter).toBe('A');
});

test('mixes items the same way every time, and never leaves them in order', () => {
  for (let count = 2; count <= 12; count += 1) {
    for (const seed of ['one', 'two', 'three']) {
      const order = shuffledIndexes(seed, count);
      const original = [...order].sort((first, second) => first - second);
      expect(order).toEqual(shuffledIndexes(seed, count));
      expect(original).toEqual(Array.from({ length: count }, (_, index) => index));
      expect(order).not.toEqual(original);
    }
  }
});

test('the matching answer points to the letter printed beside the match', () => {
  const { rows, matches } = matchingColumns(ID, matching);
  const answers = rows.map(({ left, answerLetter }) => ({
    left,
    right: matches.find(({ letter }) => letter === answerLetter)?.text,
  }));
  expect(answers).toEqual(matching.pairs);
});

test('writes each answer in words', () => {
  expect(answerText(ID, choice, FORMAT)).toBe('أ) القاهرة');
  expect(answerText(ID, { ...choice, correctOptionIndex: null }, FORMAT)).toBe('');
  expect(answerText(ID, statement, FORMAT)).toBe('صواب');
  expect(answerText(ID, blank, FORMAT)).toBe('نجم، تابع');
  expect(answerText(ID, ordering, FORMAT)).toBe('١. أول  ٢. ثان');
  expect(answerText(ID, essay, FORMAT)).toBe('');
});

test('writes instructions once before similar questions, unless there is a heading', () => {
  const pageBreak = { type: 'pageBreak' } as const;
  const printed = paperBlocks(
    blocksOf(
      choice,
      pageBreak,
      choice,
      statement,
      heading,
      essay,
      paragraph,
      { ...choice, prompt: 'Choose one' },
      matching,
    ),
  );
  expect(printed.map((_, index) => instructedType(printed, index))).toEqual([
    'multipleChoice',
    null,
    null,
    'trueFalse',
    null,
    null,
    null,
    null,
    null,
  ]);
});

test('the answer key keeps questions and the headings above them', () => {
  const blocks = blocksOf(
    { ...heading, text: 'مقدمة' },
    paragraph,
    heading,
    { ...heading, text: 'قسم', level: 2 },
    choice,
    { type: 'passage', title: 'نص', text: 'نص' },
    { ...heading, text: 'خاتمة' },
  );
  expect(answerKeyBlocks(blocks).map(({ content }) => content)).toEqual([
    heading,
    { type: 'heading', text: 'قسم', level: 2 },
    choice,
  ]);
});

test('reports questions that are not finished', () => {
  const problemsOf = (content: BlockContent, kind: 'exam' | 'worksheet' = 'worksheet') =>
    paperCheck(blocksOf(content), kind).map(({ problem }) => problem);

  expect(problemsOf(choice)).toEqual(['emptyOptions']);
  expect(problemsOf({ ...choice, prompt: '', correctOptionIndex: 0 })).toEqual([
    'noPrompt',
    'emptyOptions',
    'noAnswer',
  ]);
  expect(problemsOf({ ...statement, isTrue: null })).toEqual(['noAnswer']);
  expect(problemsOf({ ...blank, answers: ['نجم'] })).toEqual(['missingAnswers']);
  expect(problemsOf({ ...blank, text: 'بلا فراغ' })).toEqual(['noBlank']);
  expect(problemsOf({ ...matching, pairs: [{ left: 'أ', right: '' }] })).toEqual([
    'incompletePairs',
    'fewItems',
  ]);
  expect(problemsOf({ ...ordering, items: ['واحد'] })).toEqual(['fewItems']);
  expect(problemsOf({ ...essay, marks: 0 })).toEqual([]);
  expect(problemsOf({ ...essay, marks: 0 }, 'exam')).toEqual(['noMarks']);
  expect(problemsOf({ ...choice, prompt: '', options: ['', ''] })).toEqual(['emptyBlock']);
});

test('recognises texts that read from left to right', () => {
  expect(isLatinText('1. Choose')).toBe(true);
  expect(isLatinText('اختر word')).toBe(false);
  expect(isLatinText('12 + 3')).toBe(false);
});

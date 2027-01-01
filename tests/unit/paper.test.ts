import { expect, test } from 'vitest';
import { paperBlocks } from '@/features/paper/paper-blocks';
import { paperCheck } from '@/features/paper/paper-check';
import { paperFacts } from '@/features/paper/paper-facts';
import { paperFormatCreate } from '@/features/paper/paper-format';
import { pageRule } from '@/features/paper/paper-page';
import {
  BlockSchema,
  DocumentSchema,
  recordStampCreate,
  type BlockContent,
  type BlockRecord,
} from '@/shared/lib/schema';

const DAY = '2026-03-05';
const SECTION = { documentId: crypto.randomUUID(), sectionId: crypto.randomUUID() };
const BREAK: BlockContent = { type: 'pageBreak' };

function blocksOf(...contents: BlockContent[]): BlockRecord[] {
  return contents.map((content, position) =>
    BlockSchema.parse({ ...recordStampCreate(), ...SECTION, position, content }),
  );
}

function paragraph(text: string): BlockContent {
  return { type: 'paragraph', text };
}

function heading(text: string, level: 1 | 2 = 1): BlockContent {
  return { type: 'heading', text, level };
}

test('writes dates and numbers as the teacher chose', () => {
  const both = paperFormatCreate({ numeralSystem: 'arab', calendarSystem: 'hijriAndGregorian' });
  expect(both.date(DAY)).toBe('١٦ رمضان ١٤٤٧ هـ، الموافق ٥ مارس ٢٠٢٦ م');
  expect(both.number(12)).toBe('١٢');
  expect(both.minutes(90)).toBe('٩٠ دقيقة');

  const hijri = paperFormatCreate({ numeralSystem: 'latn', calendarSystem: 'hijri' });
  expect(hijri.date(DAY)).toBe('16 رمضان 1447 هـ');
  const gregorian = paperFormatCreate({ numeralSystem: 'latn', calendarSystem: 'gregorian' });
  expect(gregorian.date(DAY)).toBe('5 مارس 2026 م');
});

test('lists only the facts that the teacher wrote', () => {
  const format = paperFormatCreate({ numeralSystem: 'arab', calendarSystem: 'gregorian' });
  const exam = DocumentSchema.parse({
    ...recordStampCreate(),
    kind: 'exam',
    title: 'امتحان',
    subjectKey: 'science',
    details: { durationMinutes: 45 },
  });
  expect(paperFacts(exam, 12.5, format)).toEqual([
    { label: 'المادة', value: 'العلوم' },
    { label: 'الزمن', value: '٤٥ دقيقة' },
    { label: 'الدرجة الكلية', value: '١٢٫٥' },
  ]);
  const freeform = DocumentSchema.parse({ ...recordStampCreate(), kind: 'freeform', title: 'حر' });
  expect(paperFacts(freeform, 0, format)).toEqual([]);
});

test('leaves out empty texts and page breaks that would print an empty page', () => {
  const blocks = blocksOf(
    BREAK,
    paragraph('أول'),
    BREAK,
    paragraph('  '),
    BREAK,
    paragraph('ثان'),
    BREAK,
  );
  expect(paperBlocks(blocks).map(({ content }) => content)).toEqual([
    paragraph('أول'),
    BREAK,
    paragraph('ثان'),
  ]);
});

test('reports empty blocks, lonely headings and empty cells with their place', () => {
  const blocks = blocksOf(
    heading('فصل'),
    heading('قسم', 2),
    paragraph('نص'),
    heading('بلا محتوى', 2),
    paragraph(''),
    heading('فصل ثان'),
    {
      type: 'table',
      rows: [
        ['أ', ''],
        ['', 'ب'],
      ],
      hasHeaderRow: true,
    },
    heading('أخير'),
  );
  expect(
    paperCheck(blocks, 'freeform').map(({ blockNumber, problem }) => ({ blockNumber, problem })),
  ).toEqual([
    { blockNumber: 4, problem: 'headingAlone' },
    { blockNumber: 5, problem: 'emptyBlock' },
    { blockNumber: 7, problem: 'emptyCells' },
    { blockNumber: 8, problem: 'headingAlone' },
  ]);
  expect(paperCheck(blocks, 'freeform')[2]).toMatchObject({ count: 2, blockType: 'table' });
  expect(paperCheck(blocksOf(paragraph('نص')), 'freeform')).toEqual([]);
});

test('sets the page from the margins, the digits and the design', () => {
  const pageSettings = { fontScale: 'normal', margins: 'narrow', hasHeader: true } as const;
  const plain = pageRule({ designKey: 'modern', pageSettings, numeralSystem: 'latn' });
  expect(plain).toContain('margin: 10mm 10mm 14mm');
  expect(plain).toContain('counter(page, decimal)');
  expect(plain).not.toContain('border');
  const framed = pageRule({ designKey: 'islamic', pageSettings, numeralSystem: 'arab' });
  expect(framed).toContain('border: 3pt double');
  expect(framed).toContain('counter(page, arabic-indic)');
});

test('finds what is missing in subject blocks', () => {
  const blocks = blocksOf(
    { type: 'hadith', text: 'نص', narrator: '', source: '' },
    { type: 'solutionSteps', problem: 'مسألة', steps: [], answer: '' },
    {
      type: 'vocabulary',
      languageCode: 'en',
      entries: [
        { term: 'book', meaning: 'كتاب' },
        { term: 'pen', meaning: '' },
      ],
    },
    { type: 'equation', notation: 'chemistry', expression: 'h2 +' },
    { type: 'timeline', events: [{ date: '٢ هـ', description: 'غزوة بدر' }] },
    { type: 'code', languageName: '', code: '' },
  );
  expect(paperCheck(blocks, 'freeform')).toMatchObject([
    { problem: 'noSource', blockNumber: 1 },
    { problem: 'noSteps', blockNumber: 2 },
    { problem: 'incompleteLines', count: 1, blockNumber: 3 },
    { problem: 'incompleteEquation', blockNumber: 4 },
    { problem: 'unknownSymbols', symbols: 'h', blockNumber: 4 },
    { problem: 'emptyBlock', blockNumber: 6 },
  ]);
});

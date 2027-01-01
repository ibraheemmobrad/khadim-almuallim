import { expect, test } from 'vitest';
import { chapterLabel, chaptersOf } from '@/features/documents';
import { answerKeyBlocks } from '@/features/paper/paper-blocks';
import { contentsEntries, paperChapters } from '@/features/paper/paper-book';
import {
  BlockSchema,
  recordStampCreate,
  SectionSchema,
  type BlockContent,
  type BlockRecord,
  type SectionRecord,
} from '@/shared/lib/schema';

const documentId = crypto.randomUUID();

function sectionsOf(...titles: string[]): SectionRecord[] {
  return titles.map((title, position) =>
    SectionSchema.parse({ ...recordStampCreate(), documentId, title, position }),
  );
}

function blocksIn(section: SectionRecord | undefined, ...contents: BlockContent[]): BlockRecord[] {
  return contents.map((content, position) =>
    BlockSchema.parse({
      ...recordStampCreate(),
      documentId,
      sectionId: section?.id,
      position,
      content,
    }),
  );
}

test('numbers the chapters and skips titles that need no number', () => {
  const sections = sectionsOf('المقدمة', 'الكسور', '', 'الفصل الرابع: الزوايا', 'الخاتمة');
  expect(chaptersOf(sections, []).map(chapterLabel)).toEqual([
    'المقدمة',
    'الفصل ١: الكسور',
    'الفصل ٢',
    'الفصل الرابع: الزوايا',
    'الخاتمة',
  ]);
  // A word that only begins like "المقدمة" is an ordinary title.
  expect(chaptersOf(sectionsOf('مقدمات الهندسة'), [])[0]?.number).toBe(1);
});

test('prints written chapters only and keeps the numbers the teacher knows', () => {
  const sections = sectionsOf('الأول', 'الثاني', 'الثالث');
  const blocks = [
    ...blocksIn(
      sections[0],
      { type: 'heading', text: 'تمهيد', level: 1 },
      { type: 'heading', text: 'فرعي', level: 2 },
    ),
    ...blocksIn(sections[1], { type: 'paragraph', text: ' ' }),
    ...blocksIn(sections[2], { type: 'trueFalse', statement: 'الشمس نجم', isTrue: true, marks: 1 }),
  ];
  const chapters = paperChapters(sections, blocks);
  expect(chapters.map(({ number }) => number)).toEqual([1, 3]);
  expect(contentsEntries(chapters, ({ title }) => title)).toMatchObject([
    { text: 'الأول', isChapter: true },
    { text: 'تمهيد', isChapter: false },
    { text: 'الثالث', isChapter: true },
  ]);
  expect(paperChapters(sections, blocks, answerKeyBlocks).map(({ title }) => title)).toEqual([
    'الثالث',
  ]);
});

test('a book of one untitled text has no chapter heading and no table of contents', () => {
  const sections = sectionsOf('');
  const chapters = paperChapters(
    sections,
    blocksIn(sections[0], { type: 'paragraph', text: 'نص' }),
  );
  expect(chapters).toMatchObject([{ hasTitle: false }]);
  expect(contentsEntries(chapters, ({ title }) => title)).toEqual([]);
});

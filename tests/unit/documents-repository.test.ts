// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, expect, test } from 'vitest';
import {
  assetRead,
  blockCreate,
  blockDelete,
  blockList,
  blockMove,
  blockUpdate,
  documentCreate,
  documentDelete,
  documentDuplicate,
  documentList,
  documentLookUpdate,
  documentRead,
  documentUpdate,
  draftBlocksCreate,
  draftRead,
  draftSave,
  imageBlockCreate,
  lessonPartsUpdate,
  sectionCreate,
  sectionDelete,
  sectionList,
  sectionMove,
  sectionRename,
} from '@/features/documents/repository';
import { newContentCreate } from '@/features/documents/new-content';
import { db } from '@/shared/lib/db';
import type { BlockRecord } from '@/shared/lib/schema';

const IMAGE = {
  blob: new Blob([new Uint8Array([1, 2, 3])], { type: 'image/png' }),
  width: 10,
  height: 20,
  altText: 'خريطة',
};

function texts(blocks: BlockRecord[]): string[] {
  return blocks.map(({ content }) => (content.type === 'paragraph' ? content.text : content.type));
}

async function examCreate() {
  const exam = await documentCreate({ kind: 'exam', title: 'امتحان' });
  const [section] = await sectionList(exam.id);
  if (!section) throw new Error('Expected a first section');
  return { exam, section };
}

async function paragraphsCreate(sectionId: string, ...paragraphs: string[]) {
  const blocks: BlockRecord[] = [];
  for (const text of paragraphs) {
    blocks.push(await blockCreate(sectionId, { type: 'paragraph', text }));
  }
  return blocks;
}

beforeEach(async () => {
  await Promise.all(db.tables.map((table) => table.clear()));
});

test('changes the look without touching other fields', async () => {
  const { exam } = await examCreate();
  await documentLookUpdate(exam.id, {
    designKey: 'calm',
    pageSettings: { fontScale: 'large', margins: 'wide', hasHeader: false },
  });
  expect(await documentRead(exam.id)).toMatchObject({
    title: 'امتحان',
    designKey: 'calm',
    pageSettings: { fontScale: 'large', margins: 'wide', hasHeader: false },
  });
});

test('creates a document with defaults and one empty section', async () => {
  const { exam, section } = await examCreate();
  expect(exam).toMatchObject({
    kind: 'exam',
    designKey: 'official',
    subjectKey: 'other',
    details: { durationMinutes: null },
    pageSettings: { hasHeader: true },
  });
  expect(exam.createdAt).toBe(exam.updatedAt);
  expect(section).toMatchObject({ documentId: exam.id, title: '', position: 0 });
});

test('refuses invalid input and saves nothing', async () => {
  await expect(documentCreate({ kind: 'exam', title: '  ' })).rejects.toThrow();
  const { section } = await examCreate();
  await expect(blockCreate(section.id, { type: 'answerSpace', lineCount: -1 })).rejects.toThrow();
  expect(await documentList()).toHaveLength(1);
  expect(await blockList(section.id)).toEqual([]);
});

test('updates a document but never its kind', async () => {
  const { exam } = await examCreate();
  await documentUpdate(exam.id, {
    kind: 'exam',
    title: 'امتحان نهائي',
    details: { durationMinutes: 90 },
  });
  expect(await documentRead(exam.id)).toMatchObject({
    title: 'امتحان نهائي',
    createdAt: exam.createdAt,
    details: { durationMinutes: 90 },
  });
  await expect(documentUpdate(exam.id, { kind: 'book', title: 'كتاب' })).rejects.toThrow();
});

test('lists the most recently changed document first, counting changes inside it', async () => {
  const { exam, section } = await examCreate();
  await db.documents.update(exam.id, { updatedAt: '2020-01-01T00:00:00.000Z' });
  const book = await documentCreate({ kind: 'book', title: 'كتاب' });
  await db.documents.update(book.id, { updatedAt: '2021-01-01T00:00:00.000Z' });
  expect((await documentList()).map(({ id }) => id)).toEqual([book.id, exam.id]);

  await paragraphsCreate(section.id, 'نص');
  expect((await documentList()).map(({ id }) => id)).toEqual([exam.id, book.id]);
});

test('inserts, moves, edits and deletes blocks while keeping positions continuous', async () => {
  const { section } = await examCreate();
  const [first, , third] = await paragraphsCreate(section.id, 'أ', 'ب', 'ج');
  if (!first || !third) throw new Error('Expected three blocks');

  await blockCreate(section.id, { type: 'pageBreak' }, 1);
  expect(texts(await blockList(section.id))).toEqual(['أ', 'pageBreak', 'ب', 'ج']);

  expect(await blockMove(third.id, 'up')).toBe(true);
  expect(texts(await blockList(section.id))).toEqual(['أ', 'pageBreak', 'ج', 'ب']);
  expect(await blockMove(first.id, 'up')).toBe(false);

  await blockUpdate(third.id, { type: 'paragraph', text: 'معدّل' });
  await blockDelete(first.id);
  const blocks = await blockList(section.id);
  expect(texts(blocks)).toEqual(['pageBreak', 'معدّل', 'ب']);
  expect(blocks.map(({ position }) => position)).toEqual([0, 1, 2]);
});

test('adds, renames, moves and deletes sections but keeps the last one', async () => {
  const { exam, section } = await examCreate();
  const second = await sectionCreate(exam.id, 'الثاني');
  await sectionRename(section.id, 'الأول');
  await sectionMove(second.id, 'up');
  expect((await sectionList(exam.id)).map(({ title }) => title)).toEqual(['الثاني', 'الأول']);

  await imageBlockCreate(second.id, IMAGE, '');
  await sectionDelete(second.id);
  expect(await sectionList(exam.id)).toMatchObject([{ title: 'الأول', position: 0 }]);
  expect(await db.blocks.count()).toBe(0);
  expect(await db.assets.count()).toBe(0);
  await expect(sectionDelete(section.id)).rejects.toThrow();
});

test('refuses an image without a description', async () => {
  const { section } = await examCreate();
  await expect(imageBlockCreate(section.id, { ...IMAGE, altText: ' ' }, '')).rejects.toThrow();
  expect(await db.assets.count()).toBe(0);
});

test('a duplicate is complete and independent of the original', async () => {
  const { exam, section } = await examCreate();
  await paragraphsCreate(section.id, 'نص');
  await imageBlockCreate(section.id, IMAGE, 'شكل');

  const copy = await documentDuplicate(exam.id, 'نسخة');
  await documentDelete(exam.id);

  const [copiedSection] = await sectionList(copy.id);
  if (!copiedSection) throw new Error('Expected a copied section');
  const blocks = await blockList(copiedSection.id);
  expect(texts(blocks)).toEqual(['نص', 'image']);
  const image = blocks[1]?.content;
  if (image?.type !== 'image') throw new Error('Expected a copied image');
  expect(await assetRead(image.assetId)).toMatchObject({ documentId: copy.id, altText: 'خريطة' });
});

test('deleting a document leaves other documents untouched', async () => {
  const kept = await examCreate();
  const removed = await examCreate();
  await paragraphsCreate(kept.section.id, 'يبقى');
  await paragraphsCreate(removed.section.id, 'يُحذف');

  await documentDelete(removed.exam.id);
  expect(await db.sections.count()).toBe(1);
  expect(texts(await db.blocks.toArray())).toEqual(['يبقى']);
});

test('keeps one draft per document until its blocks are added in place', async () => {
  const { exam, section } = await examCreate();
  await paragraphsCreate(section.id, 'أول', 'أخير');
  await draftSave(exam.id, 'سؤال');
  const first = await draftRead(exam.id);
  await draftSave(exam.id, 'سؤال أطول');
  expect(await draftRead(exam.id)).toMatchObject({ id: first?.id, text: 'سؤال أطول' });

  const contents = ['ثان', 'ثالث'].map((text) => ({ type: 'paragraph', text }) as const);
  await draftBlocksCreate(section.id, contents, 1);
  const blocks = await blockList(section.id);
  expect(texts(blocks)).toEqual(['أول', 'ثان', 'ثالث', 'أخير']);
  expect(blocks.map(({ position }) => position)).toEqual([0, 1, 2, 3]);
  expect(await draftRead(exam.id)).toBeUndefined();

  // A second tap must not add them again.
  await expect(draftBlocksCreate(section.id, contents)).rejects.toThrow('Draft not found');
  expect(await db.blocks.count()).toBe(4);
});

test('a failed addition keeps the draft', async () => {
  const { exam, section } = await examCreate();
  await draftSave(exam.id, 'سؤال');
  const tooLong = { type: 'paragraph', text: 'ا'.repeat(20_001) } as const;
  await expect(draftBlocksCreate(section.id, [tooLong])).rejects.toThrow();
  expect(await draftRead(exam.id)).toMatchObject({ text: 'سؤال' });
  expect(await db.blocks.count()).toBe(0);
});

test('an emptied text and a deleted document leave no draft', async () => {
  const { exam } = await examCreate();
  await draftSave(exam.id, 'سؤال');
  await draftSave(exam.id, ' ');
  expect(await db.drafts.count()).toBe(0);
  await draftSave(exam.id, 'سؤال');
  await documentDelete(exam.id);
  expect(await db.drafts.count()).toBe(0);
});

test('saves the parts of a lesson without touching its other details', async () => {
  const plan = await documentCreate({
    kind: 'lessonPlan',
    title: 'درس',
    details: { unitTitle: 'الوحدة الأولى', homework: 'قديم' },
  });
  const parts = {
    objectives: 'هدف',
    aids: '',
    warmUp: '',
    procedures: 'خطوة',
    assessment: '',
    homework: '',
  };
  await lessonPartsUpdate(plan.id, parts);
  expect((await documentRead(plan.id))?.details).toEqual({
    unitTitle: 'الوحدة الأولى',
    lessonDate: null,
    periodCount: 1,
    ...parts,
  });
  const { exam } = await examCreate();
  await expect(lessonPartsUpdate(exam.id, parts)).rejects.toThrow('Not a lesson plan');
});

test('equations in chemistry documents start as chemical ones', async () => {
  const chemistry = await documentCreate({ kind: 'exam', title: 'أ', subjectKey: 'chemistry' });
  const physics = await documentCreate({ kind: 'exam', title: 'ب', subjectKey: 'physics' });
  expect(await newContentCreate(chemistry, 'equation')).toMatchObject({ notation: 'chemistry' });
  expect(await newContentCreate(physics, 'equation')).toMatchObject({ notation: 'mathematics' });
});

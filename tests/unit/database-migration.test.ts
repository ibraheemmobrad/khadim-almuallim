// @vitest-environment node
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { expect, test } from 'vitest';
import {
  documentBlockList,
  documentRead,
  draftRead,
  draftSave,
} from '@/features/documents/repository';
import { db } from '@/shared/lib/db';
import { BlockSchema, DocumentSchema, recordStampCreate, SectionSchema } from '@/shared/lib/schema';

/** The stores of version 1 as they were shipped in app 0.3.0 to 0.7.0. */
const VERSION_1 = {
  documents: 'id, kind, subjectKey, updatedAt',
  sections: 'id, documentId, [documentId+position]',
  blocks: 'id, documentId, [sectionId+position], updatedAt',
  assets: 'id, documentId',
  profiles: 'id',
};

test('opening a version 1 database keeps and upgrades its records', async () => {
  const document = DocumentSchema.parse({ ...recordStampCreate(), kind: 'exam', title: 'امتحان' });
  const owner = { documentId: document.id, position: 0 };
  const section = SectionSchema.parse({ ...recordStampCreate(), ...owner, title: '' });
  const block = BlockSchema.parse({
    ...recordStampCreate(),
    ...owner,
    sectionId: section.id,
    content: { type: 'essay', prompt: 'اشرح', modelAnswer: '', lineCount: 3, marks: 2 },
  });
  const { details: fullDetails, ...planFields } = DocumentSchema.parse({
    ...recordStampCreate(),
    kind: 'lessonPlan',
    title: 'درس',
  });
  // Lesson plans had only these details before version 3.
  const oldPlan = {
    ...planFields,
    details: { unitTitle: 'وحدة', lessonDate: '2026-03-05', periodCount: 2 },
  };
  const old = new Dexie(db.name);
  old.version(1).stores(VERSION_1);
  await old.table('documents').bulkAdd([document, oldPlan]);
  await old.table('sections').add(section);
  await old.table('blocks').add(block);
  old.close();

  expect(await documentRead(document.id)).toEqual(document);
  expect(await documentRead(oldPlan.id)).toEqual({
    ...oldPlan,
    details: { ...fullDetails, ...oldPlan.details },
  });
  expect(await documentBlockList(document.id)).toEqual([block]);
  await draftSave(document.id, 'سؤال');
  expect(await draftRead(document.id)).toMatchObject({ text: 'سؤال' });
});

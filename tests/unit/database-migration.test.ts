// @vitest-environment node
import 'fake-indexeddb/auto';
import Dexie from 'dexie';
import { expect, test } from 'vitest';
import {
  documentBlockList,
  documentList,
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

test('opening a version 1 database keeps its records and adds drafts', async () => {
  const document = DocumentSchema.parse({ ...recordStampCreate(), kind: 'exam', title: 'امتحان' });
  const owner = { documentId: document.id, position: 0 };
  const section = SectionSchema.parse({ ...recordStampCreate(), ...owner, title: '' });
  const block = BlockSchema.parse({
    ...recordStampCreate(),
    ...owner,
    sectionId: section.id,
    content: { type: 'essay', prompt: 'اشرح', modelAnswer: '', lineCount: 3, marks: 2 },
  });
  const old = new Dexie(db.name);
  old.version(1).stores(VERSION_1);
  await old.table('documents').add(document);
  await old.table('sections').add(section);
  await old.table('blocks').add(block);
  old.close();

  expect(await documentList()).toEqual([document]);
  expect(await documentBlockList(document.id)).toEqual([block]);
  await draftSave(document.id, 'سؤال');
  expect(await draftRead(document.id)).toMatchObject({ text: 'سؤال' });
});

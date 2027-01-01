import Dexie, { type Table } from 'dexie';
import { lessonPartsAdd } from './lesson-parts-migration';
import type {
  AssetRecord,
  BlockRecord,
  DocumentRecord,
  DraftRecord,
  ProfileRecord,
  SectionRecord,
} from './schema';

/** Also written into backup files. Raise it with every new db.version(n) or record shape change. */
export const SCHEMA_VERSION = 3;

// The owner's other GitHub Pages sites share this origin, so the name must stay specific.
export const db = new Dexie('khadim-almuallim') as Dexie & {
  documents: Table<DocumentRecord, string>;
  sections: Table<SectionRecord, string>;
  blocks: Table<BlockRecord, string>;
  assets: Table<AssetRecord, string>;
  profiles: Table<ProfileRecord, string>;
  drafts: Table<DraftRecord, string>;
};

// Version 1. Never edit a shipped version: add db.version(2) with an upgrade() instead.
db.version(1).stores({
  documents: 'id, kind, subjectKey, updatedAt',
  sections: 'id, documentId, [documentId+position]',
  blocks: 'id, documentId, [sectionId+position], updatedAt',
  assets: 'id, documentId',
  profiles: 'id',
});

// Version 2 adds a table and changes no stored record, so it needs no upgrade function.
db.version(2).stores({
  drafts: 'id, &documentId',
});

// Version 3 adds the parts of the lesson to lesson plans.
db.version(3).upgrade(async (transaction) => {
  const documents = transaction.table<unknown, string>('documents');
  const lessonPlans = await documents.where({ kind: 'lessonPlan' }).toArray();
  await documents.bulkPut(lessonPlans.map(lessonPartsAdd));
});

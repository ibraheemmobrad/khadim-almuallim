// @vitest-environment node
import 'fake-indexeddb/auto';
import { beforeEach, describe, expect, test } from 'vitest';
import {
  blockCreate,
  documentCreate,
  draftSave,
  imageBlockCreate,
  sectionList,
} from '@/features/documents/repository';
import {
  BackupError,
  backupDataMigrate,
  backupExport,
  backupImportMerging,
  backupImportReplacing,
  backupParse,
  type BackupErrorReason,
} from '@/shared/lib/backup';
import { db, SCHEMA_VERSION } from '@/shared/lib/db';
import { PROFILE_ID, ProfileSchema, type ProfileRecord } from '@/shared/lib/schema';

const OLD = '2020-01-01T00:00:00.000Z';
const NEW = '2030-01-01T00:00:00.000Z';
// Longer than one base64 chunk, to cover the joins between chunks.
const IMAGE_BYTES = Uint8Array.from({ length: 70_000 }, (_, index) => index % 251);

async function databaseClear(): Promise<void> {
  await Promise.all(db.tables.map((table) => table.clear()));
}

async function databaseSnapshot() {
  const snapshot = {
    documents: await db.documents.toArray(),
    sections: await db.sections.toArray(),
    blocks: await db.blocks.toArray(),
    assets: await db.assets.toArray(),
    drafts: await db.drafts.toArray(),
  };
  return {
    ...snapshot,
    assets: await Promise.all(
      snapshot.assets.map(async ({ blob, ...metadata }) => ({
        ...metadata,
        type: blob.type,
        bytes: [...new Uint8Array(await blob.arrayBuffer())],
      })),
    ),
  };
}

function profile(changes: Partial<ProfileRecord>): ProfileRecord {
  return ProfileSchema.parse({
    id: PROFILE_ID,
    createdAt: OLD,
    updatedAt: OLD,
    teacherName: '',
    schoolName: '',
    authorityName: '',
    logoAssetId: null,
    defaultDesignKey: 'official',
    numeralSystem: 'arab',
    calendarSystem: 'hijriAndGregorian',
    lastBackupAt: null,
    ...changes,
  });
}

async function paperCreate(title: string, paragraph: string) {
  const paper = await documentCreate({ kind: 'worksheet', title });
  const [section] = await sectionList(paper.id);
  if (!section) throw new Error('Expected a first section');
  const block = await blockCreate(section.id, { type: 'paragraph', text: paragraph });
  return { paper, section, block };
}

async function exportedBackup() {
  return backupParse((await backupExport()).text);
}

async function exportedJson() {
  return JSON.parse((await backupExport()).text) as {
    app: string;
    schemaVersion: number;
    data: { documents: object[]; sections: object[]; drafts?: object[] };
  };
}

function refusalReason(json: unknown): BackupErrorReason | undefined {
  try {
    backupParse(typeof json === 'string' ? json : JSON.stringify(json));
  } catch (error) {
    if (error instanceof BackupError) return error.reason;
    throw error;
  }
  return undefined;
}

beforeEach(databaseClear);

test('export then replace restores exactly the same data, images included', async () => {
  const { paper, section } = await paperCreate('ورقة', 'نص');
  await draftSave(paper.id, 'سؤال لم يُضف');
  const image = { blob: new Blob([IMAGE_BYTES], { type: 'image/png' }), width: 2, height: 3 };
  await imageBlockCreate(section.id, { ...image, altText: 'خريطة' }, '');
  await db.profiles.put(profile({ teacherName: 'أحمد' }));
  const before = await databaseSnapshot();

  const backup = await exportedBackup();
  await databaseClear();
  await paperCreate('ورقة ستزول', 'نص');
  await backupImportReplacing(backup);

  expect(await databaseSnapshot()).toEqual(before);
  expect(await db.profiles.get(PROFILE_ID)).toMatchObject({
    teacherName: 'أحمد',
    lastBackupAt: backup.exportedAt,
  });
});

describe('merging', () => {
  test('adds missing documents and keeps the ones only on the device', async () => {
    await paperCreate('من النسخة', 'نص');
    const backup = await exportedBackup();
    await databaseClear();
    await paperCreate('من الجهاز', 'نص');

    await backupImportMerging(backup);
    const titles = (await db.documents.toArray()).map(({ title }) => title);
    expect(titles.sort()).toEqual(['من الجهاز', 'من النسخة']);
    expect(await db.blocks.count()).toBe(2);
  });

  test('takes a newer document from the backup as a whole', async () => {
    const { paper, section } = await paperCreate('ورقة', 'من النسخة');
    await db.documents.update(paper.id, { updatedAt: NEW });
    const backup = await exportedBackup();
    await blockCreate(section.id, { type: 'paragraph', text: 'من الجهاز' });
    await db.documents.update(paper.id, { updatedAt: OLD });

    await backupImportMerging(backup);
    expect((await db.blocks.toArray()).map(({ content }) => content)).toEqual([
      { type: 'paragraph', text: 'من النسخة' },
    ]);
  });

  test('keeps a newer document on the device untouched', async () => {
    const { paper, block } = await paperCreate('ورقة', 'قديم');
    await db.documents.update(paper.id, { updatedAt: OLD });
    const backup = await exportedBackup();
    await db.blocks.update(block.id, { content: { type: 'paragraph', text: 'جديد' } });
    await db.documents.update(paper.id, { updatedAt: NEW });

    await backupImportMerging(backup);
    expect(await db.blocks.toArray()).toMatchObject([{ content: { text: 'جديد' } }]);
  });

  test('keeps the newer profile and the device backup date', async () => {
    await db.profiles.put(profile({ teacherName: 'من النسخة', updatedAt: NEW }));
    const backup = await exportedBackup();
    await db.profiles.put(profile({ teacherName: 'من الجهاز', lastBackupAt: OLD }));
    await backupImportMerging(backup);
    expect(await db.profiles.get(PROFILE_ID)).toMatchObject({
      teacherName: 'من النسخة',
      lastBackupAt: OLD,
    });

    await db.profiles.put(
      profile({ teacherName: 'الأحدث', updatedAt: '2031-01-01T00:00:00.000Z' }),
    );
    await backupImportMerging(backup);
    expect(await db.profiles.get(PROFILE_ID)).toMatchObject({ teacherName: 'الأحدث' });
  });
});

test('explains why a file is refused', async () => {
  await paperCreate('ورقة', 'نص');
  const json = await exportedJson();

  expect(refusalReason(json)).toBeUndefined();
  expect(refusalReason('not json')).toBe('notBackup');
  expect(refusalReason({ ...json, app: 'another-app' })).toBe('notBackup');
  expect(refusalReason({ ...json, schemaVersion: SCHEMA_VERSION + 1 })).toBe('newerVersion');
  expect(refusalReason({ ...json, data: { ...json.data, documents: [{}] } })).toBe('damaged');
  // Blocks and sections would lose their document.
  expect(refusalReason({ ...json, data: { ...json.data, documents: [] } })).toBe('damaged');
  expect(refusalReason({ ...json, data: { ...json.data, sections: [] } })).toBe('damaged');
});

test('accepts a backup of version 1, which had no drafts', async () => {
  const { paper } = await paperCreate('ورقة', 'نص');
  const json = await exportedJson();
  delete json.data.drafts;
  const backup = backupParse(JSON.stringify({ ...json, schemaVersion: 1 }));
  await databaseClear();
  await backupImportReplacing(backup);
  expect(await db.documents.get(paper.id)).toMatchObject({ title: 'ورقة' });
  expect(await db.drafts.count()).toBe(0);
});

test('merging brings the draft of a newer document', async () => {
  const { paper } = await paperCreate('ورقة', 'نص');
  await draftSave(paper.id, 'من النسخة');
  await db.documents.update(paper.id, { updatedAt: NEW });
  const backup = await exportedBackup();
  await draftSave(paper.id, 'من الجهاز');
  await db.documents.update(paper.id, { updatedAt: OLD });
  await backupImportMerging(backup);
  expect(await db.drafts.toArray()).toMatchObject([{ text: 'من النسخة' }]);
});

test('migrates older data one version at a time', () => {
  const addStep = (step: string) => (data: unknown) => [...(data as string[]), step];
  const migrations = { 1: addStep('1 to 2'), 2: addStep('2 to 3') };
  expect(backupDataMigrate([], 1, 3, migrations)).toEqual(['1 to 2', '2 to 3']);
  expect(backupDataMigrate([], 3, 3, migrations)).toEqual([]);
  expect(() => backupDataMigrate([], 1, 4, migrations)).toThrow('from version 3');
});

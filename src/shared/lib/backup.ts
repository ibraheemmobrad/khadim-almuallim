import { base64ToBlob, blobToBase64 } from './base64';
import { db, SCHEMA_VERSION } from './db';
import { backupLessonPartsAdd } from './lesson-parts-migration';
import {
  assetMetadataShape,
  BlockSchema,
  DocumentSchema,
  DraftSchema,
  ProfileSchema,
  SectionSchema,
  TimestampSchema,
  z,
  type AssetRecord,
} from './schema';

const APP_ID = 'khadim-almuallim';

const BackupEnvelopeSchema = z.object({
  app: z.literal(APP_ID),
  schemaVersion: z.int().min(1),
  exportedAt: TimestampSchema,
  data: z.unknown(),
});

const BackupDataSchema = z
  .object({
    documents: z.array(DocumentSchema),
    sections: z.array(SectionSchema),
    blocks: z.array(BlockSchema),
    assets: z.array(z.object({ ...assetMetadataShape, base64: z.base64() })),
    profiles: z.array(ProfileSchema).max(1),
    drafts: z.array(DraftSchema),
  })
  .refine(hasCompleteRelations, 'A record points to a parent that is not in the file');

type BackupData = z.output<typeof BackupDataSchema>;

export interface BackupFile {
  text: string;
  exportedAt: string;
}

export interface Backup {
  exportedAt: string;
  data: BackupData;
}

export type BackupErrorReason = 'notBackup' | 'newerVersion' | 'damaged';

export class BackupError extends Error {
  readonly reason: BackupErrorReason;

  constructor(reason: BackupErrorReason, options?: ErrorOptions) {
    super(`Backup refused: ${reason}`, options);
    this.name = 'BackupError';
    this.reason = reason;
  }
}

/** Turns backup data of one schema version into the next. The key is the older version. */
export type BackupMigrations = Readonly<Record<number, (data: unknown) => unknown>>;

// Add an entry for version n together with db.version(n + 1).
const BACKUP_MIGRATIONS: BackupMigrations = {
  1: (data) => (typeof data === 'object' ? { ...data, drafts: [] } : data),
  2: backupLessonPartsAdd,
};

function hasCompleteRelations(data: {
  documents: { id: string }[];
  sections: { id: string; documentId: string }[];
  blocks: { documentId: string; sectionId: string }[];
  assets: { documentId: string | null }[];
  drafts: { documentId: string }[];
}): boolean {
  const documentIds = new Set(data.documents.map(({ id }) => id));
  const documentIdBySection = new Map(data.sections.map(({ id, documentId }) => [id, documentId]));
  return (
    data.sections.every(({ documentId }) => documentIds.has(documentId)) &&
    data.blocks.every(
      ({ documentId, sectionId }) =>
        documentIds.has(documentId) && documentIdBySection.get(sectionId) === documentId,
    ) &&
    data.drafts.every(({ documentId }) => documentIds.has(documentId)) &&
    data.assets.every(({ documentId }) => documentId === null || documentIds.has(documentId))
  );
}

export function backupDataMigrate(
  data: unknown,
  fromVersion: number,
  toVersion: number,
  migrations: BackupMigrations,
): unknown {
  let migrated = data;
  for (let version = fromVersion; version < toVersion; version += 1) {
    const migrate = migrations[version];
    if (!migrate) throw new Error(`Missing backup migration from version ${String(version)}`);
    migrated = migrate(migrated);
  }
  return migrated;
}

/** Returns the whole database as the content of a backup file. */
export async function backupExport(): Promise<BackupFile> {
  const [documents, sections, blocks, assets, profiles, drafts] = await db.transaction(
    'r',
    db.tables,
    () =>
      Promise.all([
        db.documents.toArray(),
        db.sections.toArray(),
        db.blocks.toArray(),
        db.assets.toArray(),
        db.profiles.toArray(),
        db.drafts.toArray(),
      ]),
  );
  const encodedAssets = await Promise.all(
    assets.map(async ({ blob, ...metadata }) => ({
      ...metadata,
      base64: await blobToBase64(blob),
    })),
  );
  const exportedAt = new Date().toISOString();
  const text = JSON.stringify({
    app: APP_ID,
    schemaVersion: SCHEMA_VERSION,
    exportedAt,
    data: { documents, sections, blocks, assets: encodedAssets, profiles, drafts },
  });
  return { text, exportedAt };
}

/** Reads and checks a backup file without changing anything stored. */
export function backupParse(fileText: string): Backup {
  let json: unknown;
  try {
    json = JSON.parse(fileText);
  } catch (cause) {
    throw new BackupError('notBackup', { cause });
  }
  const envelope = BackupEnvelopeSchema.safeParse(json);
  if (!envelope.success) throw new BackupError('notBackup', { cause: envelope.error });

  const { schemaVersion, exportedAt, data } = envelope.data;
  if (schemaVersion > SCHEMA_VERSION) throw new BackupError('newerVersion');

  const migrated = backupDataMigrate(data, schemaVersion, SCHEMA_VERSION, BACKUP_MIGRATIONS);
  const parsed = BackupDataSchema.safeParse(migrated);
  if (!parsed.success) throw new BackupError('damaged', { cause: parsed.error });
  return { exportedAt, data: parsed.data };
}

function decodeAssets(data: BackupData): AssetRecord[] {
  return data.assets.map(({ base64, ...metadata }) => ({
    ...metadata,
    blob: base64ToBlob(base64, metadata.mimeType),
  }));
}

/** Deletes everything stored and restores the backup in its place. */
export async function backupImportReplacing({ data, exportedAt }: Backup): Promise<void> {
  const assets = decodeAssets(data);
  await db.transaction('rw', db.tables, async () => {
    await Promise.all(db.tables.map((table) => table.clear()));
    await db.documents.bulkAdd(data.documents);
    await db.sections.bulkAdd(data.sections);
    await db.blocks.bulkAdd(data.blocks);
    await db.assets.bulkAdd(assets);
    await db.drafts.bulkAdd(data.drafts);
    await db.profiles.bulkAdd(
      data.profiles.map((profile) => ({ ...profile, lastBackupAt: exportedAt })),
    );
  });
}

/**
 * Adds the backup to what is stored. When both hold the same document or profile, the one changed
 * last wins as a whole, so content from two versions is never mixed.
 */
export async function backupImportMerging({ data }: Backup): Promise<void> {
  const assets = decodeAssets(data);
  await db.transaction('rw', db.tables, async () => {
    const storedDocuments = await db.documents.bulkGet(data.documents.map(({ id }) => id));
    const incomingIds = new Set(
      data.documents
        .filter(({ updatedAt }, index) => updatedAt > (storedDocuments[index]?.updatedAt ?? ''))
        .map(({ id }) => id),
    );
    const ids = [...incomingIds];
    for (const table of [db.sections, db.blocks, db.assets, db.drafts]) {
      await table.where('documentId').anyOf(ids).delete();
    }
    await db.documents.bulkPut(data.documents.filter(({ id }) => incomingIds.has(id)));
    await db.sections.bulkPut(data.sections.filter((item) => incomingIds.has(item.documentId)));
    await db.blocks.bulkPut(data.blocks.filter((item) => incomingIds.has(item.documentId)));
    await db.drafts.bulkPut(data.drafts.filter((item) => incomingIds.has(item.documentId)));
    await db.assets.bulkPut(
      assets.filter(({ documentId }) => documentId !== null && incomingIds.has(documentId)),
    );

    const [profile] = data.profiles;
    if (!profile) return;
    const storedProfile = await db.profiles.get(profile.id);
    if (storedProfile && storedProfile.updatedAt >= profile.updatedAt) return;
    if (storedProfile?.logoAssetId) await db.assets.delete(storedProfile.logoAssetId);
    await db.assets.bulkPut(assets.filter(({ id }) => id === profile.logoAssetId));
    await db.profiles.put({ ...profile, lastBackupAt: storedProfile?.lastBackupAt ?? null });
  });
}

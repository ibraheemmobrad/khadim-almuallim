import type { Table } from 'dexie';
import { db } from '@/shared/lib/db';
import {
  AssetSchema,
  BlockSchema,
  DocumentInputSchema,
  DocumentSchema,
  DraftSchema,
  recordStampCreate,
  SectionSchema,
  type AssetRecord,
  type BlockContent,
  type BlockRecord,
  type DocumentInput,
  type DocumentLook,
  type DocumentRecord,
  type DraftRecord,
  type LessonParts,
  type SectionRecord,
} from '@/shared/lib/schema';
import { storagePersistRequest } from '@/shared/lib/storage';

export type MoveDirection = 'up' | 'down';

/** Any change inside a document counts as a change of the document: backups compare this date. */
async function documentTouch(documentId: string): Promise<void> {
  const changedCount = await db.documents.update(documentId, {
    updatedAt: new Date().toISOString(),
  });
  if (changedCount === 0) throw new Error(`Document not found: ${documentId}`);
}

async function requireRecord<T>(table: Table<T, string>, id: string): Promise<T> {
  const record = await table.get(id);
  if (!record) throw new Error(`Record not found in ${table.name}: ${id}`);
  return record;
}

/** Saves the given order as positions 0, 1, 2… and writes only the records that moved. */
async function positionsSave<T extends { position: number; updatedAt: string }>(
  table: Table<T, string>,
  orderedRecords: T[],
): Promise<void> {
  const updatedAt = new Date().toISOString();
  const movedRecords = orderedRecords
    .map((record, position) => ({ record, position }))
    .filter(({ record, position }) => record.position !== position)
    .map(({ record, position }) => ({ ...record, position, updatedAt }));
  await table.bulkPut(movedRecords);
}

/** Returns the records with one of them swapped with its neighbour, or null at the edge. */
function moveRecord<T extends { id: string }>(
  records: T[],
  id: string,
  direction: MoveDirection,
): T[] | null {
  const from = records.findIndex((record) => record.id === id);
  const to = direction === 'up' ? from - 1 : from + 1;
  const moving = records[from];
  const neighbour = records[to];
  if (!moving || !neighbour) return null;
  return records.with(from, neighbour).with(to, moving);
}

// Documents

/** Creates the document with one empty section, ready for blocks. */
export async function documentCreate(input: DocumentInput): Promise<DocumentRecord> {
  const document = DocumentSchema.parse({
    ...DocumentInputSchema.parse(input),
    ...recordStampCreate(),
  });
  const section = SectionSchema.parse({
    ...recordStampCreate(),
    documentId: document.id,
    title: '',
    position: 0,
  });
  await db.transaction('rw', db.documents, db.sections, async () => {
    await db.documents.add(document);
    await db.sections.add(section);
  });
  void storagePersistRequest();
  return document;
}

/** Most recently changed first. */
export function documentList(): Promise<DocumentRecord[]> {
  return db.documents.orderBy('updatedAt').reverse().toArray();
}

export function documentRead(id: string): Promise<DocumentRecord | undefined> {
  return db.documents.get(id);
}

/** Replaces the document's own fields. Its kind never changes, because details depend on it. */
export async function documentUpdate(id: string, input: DocumentInput): Promise<DocumentRecord> {
  const parsed = DocumentInputSchema.parse(input);
  return db.transaction('rw', db.documents, async () => {
    const stored = await requireRecord(db.documents, id);
    if (stored.kind !== parsed.kind) throw new Error('A document cannot change its kind');
    const updated = DocumentSchema.parse({
      ...parsed,
      id,
      createdAt: stored.createdAt,
      updatedAt: new Date().toISOString(),
    });
    await db.documents.put(updated);
    return updated;
  });
}

/** Changes only the look, whatever else was saved in the meantime. */
export async function documentLookUpdate(id: string, look: DocumentLook): Promise<void> {
  const { designKey, pageSettings } = look;
  await db.transaction('rw', db.documents, async () => {
    const stored = await requireRecord(db.documents, id);
    const updatedAt = new Date().toISOString();
    await db.documents.put(DocumentSchema.parse({ ...stored, designKey, pageSettings, updatedAt }));
  });
}

/** Changes only the parts of the lesson, whatever else was saved in the meantime. */
export async function lessonPartsUpdate(id: string, parts: LessonParts): Promise<void> {
  await db.transaction('rw', db.documents, async () => {
    const stored = await requireRecord(db.documents, id);
    if (stored.kind !== 'lessonPlan') throw new Error(`Not a lesson plan: ${id}`);
    const details = { ...stored.details, ...parts };
    const updatedAt = new Date().toISOString();
    await db.documents.put(DocumentSchema.parse({ ...stored, details, updatedAt }));
  });
}

/** Copies the document with everything in it under new ids. */
export async function documentDuplicate(id: string, title: string): Promise<DocumentRecord> {
  return db.transaction('rw', db.documents, db.sections, db.blocks, db.assets, async () => {
    const source = await requireRecord(db.documents, id);
    const [sections, blocks, assets] = await Promise.all([
      db.sections.where({ documentId: id }).toArray(),
      db.blocks.where({ documentId: id }).toArray(),
      db.assets.where({ documentId: id }).toArray(),
    ]);
    const copy = DocumentSchema.parse({ ...source, ...recordStampCreate(), title });
    const newIds = new Map(
      [...sections, ...assets].map((record) => [record.id, crypto.randomUUID()]),
    );
    const newIdOf = (oldId: string) => newIds.get(oldId) ?? oldId;

    await db.documents.add(copy);
    await db.sections.bulkAdd(
      sections.map((section) => ({
        ...section,
        ...recordStampCreate(),
        id: newIdOf(section.id),
        documentId: copy.id,
      })),
    );
    await db.assets.bulkAdd(
      assets.map((asset) => ({
        ...asset,
        ...recordStampCreate(),
        id: newIdOf(asset.id),
        documentId: copy.id,
      })),
    );
    await db.blocks.bulkAdd(
      blocks.map((block) => ({
        ...block,
        ...recordStampCreate(),
        documentId: copy.id,
        sectionId: newIdOf(block.sectionId),
        content:
          block.content.type === 'image'
            ? { ...block.content, assetId: newIdOf(block.content.assetId) }
            : block.content,
      })),
    );
    return copy;
  });
}

/** Deletes the document with everything that belongs to it. */
export async function documentDelete(id: string): Promise<void> {
  const ownedTables = [db.sections, db.blocks, db.assets, db.drafts];
  await db.transaction('rw', [db.documents, ...ownedTables], async () => {
    for (const table of ownedTables) {
      await table.where('documentId').equals(id).delete();
    }
    await db.documents.delete(id);
  });
}

// Sections

export function sectionList(documentId: string): Promise<SectionRecord[]> {
  return db.sections.where({ documentId }).sortBy('position');
}

export function sectionRead(id: string): Promise<SectionRecord | undefined> {
  return db.sections.get(id);
}

export async function sectionCreate(documentId: string, title: string): Promise<SectionRecord> {
  return db.transaction('rw', db.documents, db.sections, async () => {
    const section = SectionSchema.parse({
      ...recordStampCreate(),
      documentId,
      title,
      position: await db.sections.where({ documentId }).count(),
    });
    await documentTouch(documentId);
    await db.sections.add(section);
    return section;
  });
}

export async function sectionRename(id: string, title: string): Promise<void> {
  await db.transaction('rw', db.documents, db.sections, async () => {
    const section = await requireRecord(db.sections, id);
    const updatedAt = new Date().toISOString();
    await db.sections.put(SectionSchema.parse({ ...section, title, updatedAt }));
    await documentTouch(section.documentId);
  });
}

/** Returns false when the section is already first or last. */
export async function sectionMove(id: string, direction: MoveDirection): Promise<boolean> {
  return db.transaction('rw', db.documents, db.sections, async () => {
    const { documentId } = await requireRecord(db.sections, id);
    const reordered = moveRecord(await sectionList(documentId), id, direction);
    if (!reordered) return false;
    await positionsSave(db.sections, reordered);
    await documentTouch(documentId);
    return true;
  });
}

/** Deletes the section and its blocks. A document always keeps at least one section. */
export async function sectionDelete(id: string): Promise<void> {
  await db.transaction('rw', db.documents, db.sections, db.blocks, db.assets, async () => {
    const { documentId } = await requireRecord(db.sections, id);
    const remaining = (await sectionList(documentId)).filter((section) => section.id !== id);
    if (remaining.length === 0) throw new Error('A document must keep at least one section');
    await blocksDeleteWithImages(await blockList(id));
    await db.sections.delete(id);
    await positionsSave(db.sections, remaining);
    await documentTouch(documentId);
  });
}

// Blocks

export function blockList(sectionId: string): Promise<BlockRecord[]> {
  return db.blocks
    .where('[sectionId+position]')
    .between([sectionId, 0], [sectionId, Infinity])
    .toArray();
}

export function blockRead(id: string): Promise<BlockRecord | undefined> {
  return db.blocks.get(id);
}

/** All blocks of the document in reading order: by section, then by position. */
export async function documentBlockList(documentId: string): Promise<BlockRecord[]> {
  const sections = await sectionList(documentId);
  const blocksBySection = await Promise.all(sections.map(({ id }) => blockList(id)));
  return blocksBySection.flat();
}

/** Adds the block at a position, or at the end of the section when none is given. */
export async function blockCreate(
  sectionId: string,
  content: BlockContent,
  position?: number,
): Promise<BlockRecord> {
  const [block] = await blocksCreate(sectionId, [content], position);
  if (!block) throw new Error('Expected one new block');
  return block;
}

/** Adds the blocks one after another, starting at a position or at the end of the section. */
export async function blocksCreate(
  sectionId: string,
  contents: BlockContent[],
  position?: number,
): Promise<BlockRecord[]> {
  return db.transaction('rw', db.documents, db.sections, db.blocks, async () => {
    const { documentId } = await requireRecord(db.sections, sectionId);
    const blocks = await blockList(sectionId);
    const firstPosition = Math.min(position ?? blocks.length, blocks.length);
    const newBlocks = contents.map((content, index) =>
      BlockSchema.parse({
        ...recordStampCreate(),
        documentId,
        sectionId,
        position: firstPosition + index,
        content,
      }),
    );
    await positionsSave(db.blocks, blocks.toSpliced(firstPosition, 0, ...newBlocks));
    await db.blocks.bulkPut(newBlocks);
    await documentTouch(documentId);
    return newBlocks;
  });
}

export async function blockUpdate(id: string, content: BlockContent): Promise<void> {
  await db.transaction('rw', db.documents, db.blocks, async () => {
    const block = await requireRecord(db.blocks, id);
    const updatedAt = new Date().toISOString();
    await db.blocks.put(BlockSchema.parse({ ...block, content, updatedAt }));
    await documentTouch(block.documentId);
  });
}

/** Moves the block within its section. Returns false when it is already first or last. */
export async function blockMove(id: string, direction: MoveDirection): Promise<boolean> {
  return db.transaction('rw', db.documents, db.blocks, async () => {
    const { documentId, sectionId } = await requireRecord(db.blocks, id);
    const reordered = moveRecord(await blockList(sectionId), id, direction);
    if (!reordered) return false;
    await positionsSave(db.blocks, reordered);
    await documentTouch(documentId);
    return true;
  });
}

export async function blockDelete(id: string): Promise<void> {
  await db.transaction('rw', db.documents, db.blocks, db.assets, async () => {
    const block = await requireRecord(db.blocks, id);
    await blocksDeleteWithImages([block]);
    await positionsSave(db.blocks, await blockList(block.sectionId));
    await documentTouch(block.documentId);
  });
}

async function blocksDeleteWithImages(blocks: BlockRecord[]): Promise<void> {
  const assetIds = blocks.flatMap(({ content }) =>
    content.type === 'image' ? [content.assetId] : [],
  );
  await db.assets.bulkDelete(assetIds);
  await db.blocks.bulkDelete(blocks.map(({ id }) => id));
}

// Images

export type AssetInput = Pick<AssetRecord, 'blob' | 'width' | 'height' | 'altText'>;

/** Stores an image and the block that shows it, so neither can exist without the other. */
export async function imageBlockCreate(
  sectionId: string,
  input: AssetInput,
  caption: string,
  position?: number,
): Promise<BlockRecord> {
  return db.transaction('rw', db.documents, db.sections, db.blocks, db.assets, async () => {
    const { documentId } = await requireRecord(db.sections, sectionId);
    const asset = AssetSchema.parse({
      ...input,
      ...recordStampCreate(),
      documentId,
      mimeType: input.blob.type,
    });
    await db.assets.add(asset);
    return blockCreate(sectionId, { type: 'image', assetId: asset.id, caption }, position);
  });
}

export async function assetAltTextUpdate(id: string, altText: string): Promise<void> {
  await db.transaction('rw', db.documents, db.assets, async () => {
    const asset = await requireRecord(db.assets, id);
    const updatedAt = new Date().toISOString();
    await db.assets.put(AssetSchema.parse({ ...asset, altText, updatedAt }));
    if (asset.documentId) await documentTouch(asset.documentId);
  });
}

/** Every image of the document. */
export function documentAssetList(documentId: string): Promise<AssetRecord[]> {
  return db.assets.where({ documentId }).toArray();
}

export function assetRead(id: string): Promise<AssetRecord | undefined> {
  return db.assets.get(id);
}

// Drafts

export function draftRead(documentId: string): Promise<DraftRecord | undefined> {
  return db.drafts.get({ documentId });
}

/** Keeps the text until its questions are added. An empty text leaves no draft. */
export async function draftSave(documentId: string, text: string): Promise<void> {
  await db.transaction('rw', db.documents, db.drafts, async () => {
    const stored = await draftRead(documentId);
    if (text.trim() === '') {
      if (!stored) return;
      await db.drafts.delete(stored.id);
    } else {
      const stamp = recordStampCreate();
      const identity = stored ? { id: stored.id, createdAt: stored.createdAt } : {};
      await db.drafts.put(DraftSchema.parse({ ...stamp, ...identity, documentId, text }));
    }
    await documentTouch(documentId);
  });
}

/** Adds the blocks that were read from the draft and deletes it, so they are never added twice. */
export async function draftBlocksCreate(
  sectionId: string,
  contents: BlockContent[],
  position?: number,
): Promise<BlockRecord[]> {
  return db.transaction('rw', [db.documents, db.sections, db.blocks, db.drafts], async () => {
    const { documentId } = await requireRecord(db.sections, sectionId);
    const deletedCount = await db.drafts.where({ documentId }).delete();
    if (deletedCount === 0) throw new Error(`Draft not found for document: ${documentId}`);
    return blocksCreate(sectionId, contents, position);
  });
}

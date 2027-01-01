import { useSearchParams } from 'react-router';
import {
  blockCreate,
  blockRead,
  draftBlocksCreate,
  imageBlockCreate,
  sectionList,
} from '../../repository';
import type { AssetInput } from '../../repository';
import type { BlockContent, BlockRecord } from '@/shared/lib/schema';

const AFTER_PARAM = 'after';

export function addPath(documentId: string, afterBlockId: string): string {
  return `/documents/${documentId}/add?${new URLSearchParams({ [AFTER_PARAM]: afterBlockId }).toString()}`;
}

interface InsertTarget {
  sectionId: string;
  /** Undefined means the end of the section. */
  position: number | undefined;
}

async function insertTargetRead(
  documentId: string,
  afterBlockId: string | null,
): Promise<InsertTarget> {
  const previousBlock = afterBlockId ? await blockRead(afterBlockId) : undefined;
  if (previousBlock) {
    return { sectionId: previousBlock.sectionId, position: previousBlock.position + 1 };
  }
  const lastSection = (await sectionList(documentId)).at(-1);
  if (!lastSection) throw new Error(`Document has no sections: ${documentId}`);
  return { sectionId: lastSection.id, position: undefined };
}

/** Adds blocks after the one named in the address, or at the end of the document. */
export function useBlockInsert(documentId: string): {
  insertBlock: (content: BlockContent) => Promise<BlockRecord>;
  insertImage: (image: AssetInput, caption: string) => Promise<BlockRecord>;
  insertDraft: (contents: BlockContent[]) => Promise<BlockRecord[]>;
  search: string;
} {
  const [searchParams] = useSearchParams();
  const afterBlockId = searchParams.get(AFTER_PARAM);

  return {
    insertBlock: async (content) => {
      const { sectionId, position } = await insertTargetRead(documentId, afterBlockId);
      return blockCreate(sectionId, content, position);
    },
    insertImage: async (image, caption) => {
      const { sectionId, position } = await insertTargetRead(documentId, afterBlockId);
      return imageBlockCreate(sectionId, image, caption, position);
    },
    insertDraft: async (contents) => {
      const { sectionId, position } = await insertTargetRead(documentId, afterBlockId);
      return draftBlocksCreate(sectionId, contents, position);
    },
    search: afterBlockId ? `?${searchParams.toString()}` : '',
  };
}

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
const IN_PARAM = 'in';

/** Address for adding after a block, at the end of a chapter, or at the end of the document. */
export function addPath(
  documentId: string,
  place: { [AFTER_PARAM]: string } | { [IN_PARAM]: string } | Record<string, never>,
): string {
  const search = new URLSearchParams(place).toString();
  return `/documents/${documentId}/add${search === '' ? '' : `?${search}`}`;
}

interface InsertTarget {
  sectionId: string;
  /** Undefined means the end of the section. */
  position: number | undefined;
}

async function insertTargetRead(
  documentId: string,
  searchParams: URLSearchParams,
): Promise<InsertTarget> {
  const afterBlockId = searchParams.get(AFTER_PARAM);
  const previousBlock = afterBlockId ? await blockRead(afterBlockId) : undefined;
  if (previousBlock) {
    return { sectionId: previousBlock.sectionId, position: previousBlock.position + 1 };
  }
  const sections = await sectionList(documentId);
  const chapterId = searchParams.get(IN_PARAM);
  const section = sections.find(({ id }) => id === chapterId) ?? sections.at(-1);
  if (!section) throw new Error(`Document has no sections: ${documentId}`);
  return { sectionId: section.id, position: undefined };
}

/** Adds blocks at the place named in the address. */
export function useBlockInsert(documentId: string): {
  insertBlock: (content: BlockContent) => Promise<BlockRecord>;
  insertImage: (image: AssetInput, caption: string) => Promise<BlockRecord>;
  insertDraft: (contents: BlockContent[]) => Promise<BlockRecord[]>;
  search: string;
} {
  const [searchParams] = useSearchParams();
  const search = searchParams.toString();

  return {
    insertBlock: async (content) => {
      const { sectionId, position } = await insertTargetRead(documentId, searchParams);
      return blockCreate(sectionId, content, position);
    },
    insertImage: async (image, caption) => {
      const { sectionId, position } = await insertTargetRead(documentId, searchParams);
      return imageBlockCreate(sectionId, image, caption, position);
    },
    insertDraft: async (contents) => {
      const { sectionId, position } = await insertTargetRead(documentId, searchParams);
      return draftBlocksCreate(sectionId, contents, position);
    },
    search: search === '' ? '' : `?${search}`,
  };
}

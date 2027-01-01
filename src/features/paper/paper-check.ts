import { isBlankText, isEditableContent, type EditableContent } from '@/features/documents';
import type { BlockRecord } from '@/shared/lib/schema';
import { paperBlocks } from './paper-blocks';

export type PaperIssue = {
  blockId: string;
  blockType: EditableContent['type'];
  /** Counted from 1, as the editor announces it. */
  blockNumber: number;
} & ({ problem: 'emptyBlock' | 'headingAlone' } | { problem: 'emptyCells'; count: number });

/** Ids of headings followed by nothing, a page break, or a heading of the same or higher level. */
function lonelyHeadingIds(blocks: BlockRecord[]): Set<string> {
  const printed = paperBlocks(blocks);
  const lonely = printed.filter(({ content }, index) => {
    if (content.type !== 'heading') return false;
    const next = printed[index + 1]?.content;
    if (!next || next.type === 'pageBreak') return true;
    return next.type === 'heading' && next.level <= content.level;
  });
  return new Set(lonely.map(({ id }) => id));
}

/** Finds by reading what a sighted person would notice by looking at the paper. */
export function paperCheck(blocks: BlockRecord[]): PaperIssue[] {
  const headingIds = lonelyHeadingIds(blocks);
  return blocks.flatMap(({ id, content }, index): PaperIssue[] => {
    if (!isEditableContent(content)) return [];
    const place = { blockId: id, blockType: content.type, blockNumber: index + 1 };
    if (isBlankText(content)) return [{ ...place, problem: 'emptyBlock' }];
    if (headingIds.has(id)) return [{ ...place, problem: 'headingAlone' }];
    if (content.type === 'table') {
      const count = content.rows.flat().filter((cell) => cell.trim() === '').length;
      if (count > 0) return [{ ...place, problem: 'emptyCells', count }];
    }
    return [];
  });
}

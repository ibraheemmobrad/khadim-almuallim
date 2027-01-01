import { isBlankText, isEditableContent, type EditableContent } from '@/features/documents';
import type { BlockRecord } from '@/shared/lib/schema';

export interface PaperBlock {
  id: string;
  content: EditableContent;
}

/**
 * The blocks that reach the paper. Texts never written are left out, and so are page breaks that
 * would only produce an empty page.
 */
export function paperBlocks(blocks: BlockRecord[]): PaperBlock[] {
  const printed: PaperBlock[] = [];
  for (const { id, content } of blocks) {
    if (!isEditableContent(content) || isBlankText(content)) continue;
    const previousType = printed.at(-1)?.content.type;
    const isRedundantBreak =
      content.type === 'pageBreak' && (previousType === undefined || previousType === 'pageBreak');
    if (!isRedundantBreak) printed.push({ id, content });
  }
  if (printed.at(-1)?.content.type === 'pageBreak') printed.pop();
  return printed;
}

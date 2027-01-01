import type { BlockContent, DocumentRecord } from '@/shared/lib/schema';
import { NEW_CONTENT, type BlockType } from './block-catalog';
import { isQuestion, similarQuestionCreate } from './question';
import { documentBlockList } from './repository';

/**
 * Content for a block that is being added. A question takes the marks and size of the latest one of
 * its type, so that the teacher sets them once.
 */
export async function newContentCreate(
  document: DocumentRecord,
  type: Exclude<BlockType, 'image'>,
): Promise<BlockContent> {
  const newContent = NEW_CONTENT[type];
  if (!isQuestion(newContent)) return newContent;

  const blocks = await documentBlockList(document.id);
  const latest = blocks.findLast(({ content }) => content.type === type)?.content;
  if (latest && isQuestion(latest)) return similarQuestionCreate(latest);
  return { ...newContent, marks: document.kind === 'exam' ? 1 : 0 };
}

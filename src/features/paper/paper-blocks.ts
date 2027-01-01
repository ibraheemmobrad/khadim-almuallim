import {
  isBlankText,
  isEditableContent,
  isQuestion,
  questionNumbers,
  type EditableContent,
  type QuestionType,
} from '@/features/documents';
import type { BlockRecord } from '@/shared/lib/schema';
import { isLatinText } from './text-direction';

export interface PaperBlock {
  id: string;
  content: EditableContent;
  /** Undefined for everything but questions. */
  questionNumber: number | undefined;
}

/**
 * The blocks that reach the paper. Texts never written are left out, and so are page breaks that
 * would only produce an empty page.
 */
export function paperBlocks(blocks: BlockRecord[]): PaperBlock[] {
  const numbers = questionNumbers(blocks);
  const printed: PaperBlock[] = [];
  for (const { id, content } of blocks) {
    if (!isEditableContent(content) || isBlankText(content)) continue;
    const previousType = printed.at(-1)?.content.type;
    const isRedundantBreak =
      content.type === 'pageBreak' && (previousType === undefined || previousType === 'pageBreak');
    if (!isRedundantBreak) printed.push({ id, content, questionNumber: numbers.get(id) });
  }
  if (printed.at(-1)?.content.type === 'pageBreak') printed.pop();
  return printed;
}

/** The questions, with the headings that have at least one question under them. */
export function answerKeyBlocks(blocks: BlockRecord[]): PaperBlock[] {
  const relevant = paperBlocks(blocks).filter(
    ({ content }) => content.type === 'heading' || isQuestion(content),
  );
  return relevant.filter(({ content }, index) => {
    if (content.type !== 'heading') return true;
    const following = relevant.slice(index + 1).map((block) => block.content);
    const end = following.findIndex(
      (next) => next.type === 'heading' && next.level <= content.level,
    );
    return (end === -1 ? following : following.slice(0, end)).some(isQuestion);
  });
}

type InstructedType = Exclude<QuestionType, 'matching' | 'ordering'>;

/**
 * The type to write instructions for before this block: the first of a run of similar questions.
 * There are none after the teacher's own heading, nor in foreign languages. Matching and ordering
 * questions carry their own instructions.
 */
export function instructedType(blocks: PaperBlock[], index: number): InstructedType | null {
  const content = blocks[index]?.content;
  if (!content || !isQuestion(content)) return null;
  if (content.type === 'matching' || content.type === 'ordering') return null;
  const text =
    content.type === 'trueFalse'
      ? content.statement
      : content.type === 'fillBlank'
        ? content.text
        : content.prompt;
  if (isLatinText(text)) return null;
  const previous = blocks.slice(0, index).findLast((block) => block.content.type !== 'pageBreak');
  const previousType = previous?.content.type;
  return previousType === content.type || previousType === 'heading' ? null : content.type;
}

import type { BlockContent, DocumentRecord } from '@/shared/lib/schema';
import { NEW_CONTENT, type BlockType } from './block-catalog';
import { isQuestion, QUESTION_TYPES, similarQuestionCreate, type QuestionType } from './question';
import type { QuestionDefaults } from './question-parser';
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
  if (newContent.type === 'equation' && document.subjectKey === 'chemistry') {
    return { ...newContent, notation: 'chemistry' };
  }
  if (!isQuestion(newContent)) return newContent;

  const blocks = await documentBlockList(document.id);
  const latest = blocks.findLast(({ content }) => content.type === type)?.content;
  if (latest && isQuestion(latest)) return similarQuestionCreate(latest);
  return { ...newContent, marks: document.kind === 'exam' ? 1 : 0 };
}

/** What questions read from a text get when the text does not say it. */
export async function questionDefaultsRead(document: DocumentRecord): Promise<QuestionDefaults> {
  const contents = await Promise.all(
    QUESTION_TYPES.map((type) => newContentCreate(document, type)),
  );
  const marksOf = (type: QuestionType) => {
    const content = contents.find((candidate) => candidate.type === type);
    return content && isQuestion(content) ? content.marks : 0;
  };
  const essay = contents.find((content) => content.type === 'essay');
  return {
    marks: {
      multipleChoice: marksOf('multipleChoice'),
      trueFalse: marksOf('trueFalse'),
      fillBlank: marksOf('fillBlank'),
      matching: marksOf('matching'),
      ordering: marksOf('ordering'),
      essay: marksOf('essay'),
    },
    essayLineCount: essay?.type === 'essay' ? essay.lineCount : NEW_CONTENT.essay.lineCount,
  };
}

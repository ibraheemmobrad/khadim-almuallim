import { Fragment } from 'react';
import { isQuestion } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { AssetRecord } from '@/shared/lib/schema';
import { instructedType, type PaperBlock } from '../paper-blocks';
import type { PaperContent } from '../paper-content';
import type { PaperFormat } from '../paper-format';
import { PaperAnswer } from './PaperAnswer';
import { PaperBlockView } from './PaperBlockView';
import { PaperQuestion } from './PaperQuestion';

const INSTRUCTION_KEYS = {
  multipleChoice: 'questions.instructMultipleChoice',
  trueFalse: 'questions.instructTrueFalse',
  fillBlank: 'questions.instructFillBlank',
  essay: 'questions.instructEssay',
} as const;

interface PaperBlockListProps {
  blocks: PaperBlock[];
  assetsById: Map<string, AssetRecord>;
  quran: PaperContent['quran'];
  format: PaperFormat;
  isAnswerKey: boolean;
}

/** Blocks one after another, with the instructions that the app writes above questions. */
export function PaperBlockList({
  blocks,
  assetsById,
  quran,
  format,
  isAnswerKey,
}: PaperBlockListProps) {
  return blocks.map(({ id, content: blockContent, questionNumber }, index) => {
    if (!isQuestion(blockContent)) {
      return (
        <PaperBlockView
          key={id}
          id={id}
          content={blockContent}
          assetsById={assetsById}
          quran={quran}
          format={format}
        />
      );
    }
    // Every printed question has a number: both come from the same list of written questions.
    if (questionNumber === undefined) return null;
    const QuestionView = isAnswerKey ? PaperAnswer : PaperQuestion;
    const type = isAnswerKey ? null : instructedType(blocks, index);
    return (
      <Fragment key={id}>
        {type && <p className="paper-task">{t(INSTRUCTION_KEYS[type])}</p>}
        <QuestionView id={id} number={questionNumber} content={blockContent} format={format} />
      </Fragment>
    );
  });
}

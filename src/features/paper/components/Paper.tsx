import { Fragment, useEffect, type Ref } from 'react';
import { isQuestion, marksTotal } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { answerKeyBlocks, instructedType, paperBlocks } from '../paper-blocks';
import type { PaperContent } from '../paper-content';
import { paperFormatCreate } from '../paper-format';
import { pageRule, pageRuleApply } from '../paper-page';
import { PaperAnswer } from './PaperAnswer';
import { PaperBlockView } from './PaperBlockView';
import { PaperHeader } from './PaperHeader';
import { PaperLesson } from './PaperLesson';
import { PaperQuestion } from './PaperQuestion';
import './paper.css';

const INSTRUCTION_KEYS = {
  multipleChoice: 'questions.instructMultipleChoice',
  trueFalse: 'questions.instructTrueFalse',
  fillBlank: 'questions.instructFillBlank',
  essay: 'questions.instructEssay',
} as const;

interface PaperProps {
  document: DocumentRecord;
  content: PaperContent;
  /** Prints the questions with their answers instead of the student's paper. */
  isAnswerKey?: boolean;
  ref?: Ref<HTMLElement>;
}

/** The printed document. On screen it is a preview that reflows to the width of the phone. */
export function Paper({ document, content, isAnswerKey = false, ref }: PaperProps) {
  const { blocks, assetsById, profile, logo } = content;
  const { numeralSystem } = profile;
  const rule = pageRule({ ...document, numeralSystem });
  const format = paperFormatCreate(profile);
  const printed = isAnswerKey ? answerKeyBlocks(blocks) : paperBlocks(blocks);

  useEffect(() => pageRuleApply(rule), [rule]);

  return (
    <article
      ref={ref}
      className="paper"
      data-design={document.designKey}
      data-font-scale={document.pageSettings.fontScale}
      data-numerals={numeralSystem}
    >
      <PaperHeader
        document={document}
        profile={profile}
        logo={logo}
        totalMarks={marksTotal(printed)}
        isAnswerKey={isAnswerKey}
        format={format}
      />
      {!isAnswerKey && <PaperLesson document={document} />}
      {printed.map(({ id, content: blockContent, questionNumber }, index) => {
        if (!isQuestion(blockContent)) {
          return (
            <PaperBlockView
              key={id}
              content={blockContent}
              assetsById={assetsById}
              format={format}
            />
          );
        }
        // Every printed question has a number: both come from the same list of written questions.
        if (questionNumber === undefined) return null;
        const QuestionView = isAnswerKey ? PaperAnswer : PaperQuestion;
        const type = isAnswerKey ? null : instructedType(printed, index);
        return (
          <Fragment key={id}>
            {type && <p className="paper-task">{t(INSTRUCTION_KEYS[type])}</p>}
            <QuestionView id={id} number={questionNumber} content={blockContent} format={format} />
          </Fragment>
        );
      })}
    </article>
  );
}

import { useEffect, type ReactNode, type Ref } from 'react';
import { marksTotal } from '@/features/documents';
import type { DocumentRecord, ProfileRecord } from '@/shared/lib/schema';
import { answerKeyBlocks, paperBlocks } from '../paper-blocks';
import type { PaperContent } from '../paper-content';
import { paperFormatCreate } from '../paper-format';
import { pageRule, pageRuleApply } from '../paper-page';
import { PaperBlockList } from './PaperBlockList';
import { PaperBook } from './PaperBook';
import { PaperHeader } from './PaperHeader';
import { PaperLesson } from './PaperLesson';
import './paper.css';

interface PaperProps {
  document: DocumentRecord;
  content: PaperContent;
  /** Prints the questions with their answers instead of the student's paper. */
  isAnswerKey?: boolean;
  ref?: Ref<HTMLElement>;
}

/** The printed document. On screen it is a preview that reflows to the width of the phone. */
export function Paper({ document, content, isAnswerKey = false, ref }: PaperProps) {
  const { blocks, assetsById, quran, profile, logo } = content;
  const { numeralSystem } = profile;
  const rule = pageRule({ ...document, numeralSystem });
  const format = paperFormatCreate(profile);
  const printed = isAnswerKey ? answerKeyBlocks(blocks) : paperBlocks(blocks);

  useEffect(() => pageRuleApply(rule), [rule]);

  if (document.kind === 'book') {
    return (
      <PaperSheet ref={ref} document={document} numeralSystem={numeralSystem}>
        <PaperBook
          document={document}
          content={content}
          format={format}
          isAnswerKey={isAnswerKey}
        />
      </PaperSheet>
    );
  }

  return (
    <PaperSheet ref={ref} document={document} numeralSystem={numeralSystem}>
      <PaperHeader
        document={document}
        profile={profile}
        logo={logo}
        totalMarks={marksTotal(printed)}
        isAnswerKey={isAnswerKey}
        format={format}
      />
      {!isAnswerKey && <PaperLesson document={document} />}
      <PaperBlockList
        blocks={printed}
        assetsById={assetsById}
        quran={quran}
        format={format}
        isAnswerKey={isAnswerKey}
      />
    </PaperSheet>
  );
}

interface PaperSheetProps extends Pick<PaperProps, 'document'> {
  ref: Ref<HTMLElement> | undefined;
  numeralSystem: ProfileRecord['numeralSystem'];
  children: ReactNode;
}

function PaperSheet({ document, numeralSystem, ref, children }: PaperSheetProps) {
  return (
    <article
      ref={ref}
      className="paper"
      data-design={document.designKey}
      data-font-scale={document.pageSettings.fontScale}
      data-numerals={numeralSystem}
    >
      {children}
    </article>
  );
}

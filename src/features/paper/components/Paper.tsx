import { useEffect, type Ref } from 'react';
import type { DocumentRecord } from '@/shared/lib/schema';
import { paperBlocks } from '../paper-blocks';
import type { PaperContent } from '../paper-content';
import { paperFormatCreate } from '../paper-format';
import { pageRule, pageRuleApply } from '../paper-page';
import { PaperBlockView } from './PaperBlockView';
import { PaperHeader } from './PaperHeader';
import './paper.css';

interface PaperProps {
  document: DocumentRecord;
  content: PaperContent;
  ref?: Ref<HTMLElement>;
}

/** The printed document. On screen it is a preview that reflows to the width of the phone. */
export function Paper({ document, content, ref }: PaperProps) {
  const { blocks, assetsById, profile, logo } = content;
  const { numeralSystem } = profile;
  const rule = pageRule({ ...document, numeralSystem });
  const format = paperFormatCreate(profile);

  useEffect(() => pageRuleApply(rule), [rule]);

  return (
    <article
      ref={ref}
      className="paper"
      data-design={document.designKey}
      data-font-scale={document.pageSettings.fontScale}
      data-numerals={numeralSystem}
    >
      <PaperHeader document={document} profile={profile} logo={logo} format={format} />
      {paperBlocks(blocks).map((block) => (
        <PaperBlockView
          key={block.id}
          content={block.content}
          assetsById={assetsById}
          format={format}
        />
      ))}
    </article>
  );
}

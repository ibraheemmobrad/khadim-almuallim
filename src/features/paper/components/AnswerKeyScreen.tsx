import { useLiveQuery } from 'dexie-react-hooks';
import { useRef } from 'react';
import { WithDocument } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { Screen } from '@/shared/ui';
import { answerKeyBlocks } from '../paper-blocks';
import { paperContentRead } from '../paper-content';
import { Paper } from './Paper';
import { PrintButton } from './PrintButton';

export function AnswerKeyScreen() {
  return <WithDocument>{(document) => <AnswerKey document={document} />}</WithDocument>;
}

function AnswerKey({ document }: { document: DocumentRecord }) {
  const paperRef = useRef<HTMLElement>(null);
  const content = useLiveQuery(() => paperContentRead(document.id), [document.id]);

  return (
    <Screen
      title={t('paper.answerKey')}
      documentTitle={t('paper.answerKeyFile', { title: document.title })}
      backTo={`/documents/${document.id}/export`}
    >
      {content &&
        (answerKeyBlocks(content.blocks).length === 0 ? (
          <p>{t('paper.noQuestions')}</p>
        ) : (
          <>
            <PrintButton paperRef={paperRef} />
            <section aria-label={t('paper.preview')}>
              <Paper ref={paperRef} document={document} content={content} isAnswerKey />
            </section>
          </>
        ))}
    </Screen>
  );
}

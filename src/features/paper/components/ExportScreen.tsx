import { useLiveQuery } from 'dexie-react-hooks';
import { useRef } from 'react';
import { Link } from 'react-router';
import { WithDocument, writtenLessonParts } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { AnswerKeyIcon, buttonClassName, DesignIcon, ListRow, Screen } from '@/shared/ui';
import { answerKeyBlocks, paperBlocks } from '../paper-blocks';
import { paperContentRead, type PaperContent } from '../paper-content';
import { CheckCard } from './CheckCard';
import { Paper } from './Paper';
import { PrintButton } from './PrintButton';

export function ExportScreen() {
  return <WithDocument>{(document) => <DocumentExport document={document} />}</WithDocument>;
}

function DocumentExport({ document }: { document: DocumentRecord }) {
  const documentPath = `/documents/${document.id}`;
  const content = useLiveQuery(() => paperContentRead(document.id), [document.id]);

  return (
    // Browsers suggest the document title as the PDF file name.
    <Screen title={t('paper.exportTitle')} documentTitle={document.title} backTo={documentPath}>
      {content &&
        (paperBlocks(content.blocks).length + writtenLessonParts(document).length === 0 ? (
          <>
            <p>{t('paper.empty')}</p>
            <Link to={documentPath} replace className={buttonClassName('primary')}>
              {t('paper.openDocument')}
            </Link>
          </>
        ) : (
          <PrintableDocument document={document} content={content} />
        ))}
    </Screen>
  );
}

function PrintableDocument({
  document,
  content,
}: {
  document: DocumentRecord;
  content: PaperContent;
}) {
  const paperRef = useRef<HTMLElement>(null);

  return (
    <>
      <PrintButton paperRef={paperRef} />
      <ul className="grid gap-2 print:hidden">
        <ListRow
          className="bg-surface"
          to={`/documents/${document.id}/design`}
          icon={<DesignIcon />}
          title={t('paper.design', { design: t(`designNames.${document.designKey}`) })}
          description={t(`designDescriptions.${document.designKey}`)}
        />
        {answerKeyBlocks(content.blocks).length > 0 && (
          <ListRow
            className="bg-surface"
            to={`/documents/${document.id}/answer-key`}
            icon={<AnswerKeyIcon />}
            title={t('paper.answerKey')}
            description={t('paper.answerKeyHint')}
          />
        )}
      </ul>
      <CheckCard document={document} content={content} />
      <section aria-label={t('paper.preview')}>
        <Paper ref={paperRef} document={document} content={content} />
      </section>
    </>
  );
}

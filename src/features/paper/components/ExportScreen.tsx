import { useLiveQuery } from 'dexie-react-hooks';
import { useRef } from 'react';
import { Link } from 'react-router';
import { WithDocument } from '@/features/documents';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { Button, buttonClassName, DesignIcon, ListRow, PrintIcon, Screen } from '@/shared/ui';
import { paperBlocks } from '../paper-blocks';
import { paperContentRead, type PaperContent } from '../paper-content';
import { paperPrint } from '../paper-print';
import { CheckCard } from './CheckCard';
import { Paper } from './Paper';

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
        (paperBlocks(content.blocks).length === 0 ? (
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
      <div className="space-y-4 print:hidden">
        <p id="print-help" className="text-muted">
          {t('paper.help')}
        </p>
        <Button
          className="w-full"
          aria-describedby="print-help"
          onClick={() => {
            if (paperRef.current) void paperPrint(paperRef.current);
          }}
        >
          <PrintIcon />
          {t('paper.print')}
        </Button>
        <ul>
          <ListRow
            className="bg-surface"
            to={`/documents/${document.id}/design`}
            icon={<DesignIcon />}
            title={t('paper.design', { design: t(`designNames.${document.designKey}`) })}
            description={t(`designDescriptions.${document.designKey}`)}
          />
        </ul>
      </div>
      <CheckCard document={document} content={content} />
      <section aria-label={t('paper.preview')}>
        <Paper ref={paperRef} document={document} content={content} />
      </section>
    </>
  );
}

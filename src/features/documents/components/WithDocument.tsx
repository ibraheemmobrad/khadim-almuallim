import { useLiveQuery } from 'dexie-react-hooks';
import type { ReactNode } from 'react';
import { Link, useLoaderData, useParams } from 'react-router';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { buttonClassName, Screen } from '@/shared/ui';
import { documentRead } from '../repository';
import type { documentLoader } from '../screen-loaders';

interface WithDocumentProps {
  children: (document: DocumentRecord) => ReactNode;
}

/**
 * Follows the document named in the address, and explains when it no longer exists. The route needs
 * the documentLoader.
 */
export function WithDocument({ children }: WithDocumentProps) {
  const { documentId = '' } = useParams();
  const document = useLiveQuery(
    async () => (await documentRead(documentId)) ?? null,
    [documentId],
    useLoaderData<typeof documentLoader>(),
  );

  if (document === null) {
    return (
      <Screen title={t('documents.notFound')} backTo="/documents">
        <p>{t('documents.notFoundHint')}</p>
        <Link to="/documents" replace className={buttonClassName('primary')}>
          {t('documents.openList')}
        </Link>
      </Screen>
    );
  }
  return children(document);
}

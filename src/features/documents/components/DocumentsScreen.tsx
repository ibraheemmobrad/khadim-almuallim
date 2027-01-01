import { useLiveQuery } from 'dexie-react-hooks';
import { Link } from 'react-router';
import { t } from '@/shared/lib/i18n';
import { buttonClassName, Screen } from '@/shared/ui';
import { documentList } from '../repository';
import { DocumentRows } from './DocumentRows';

export function DocumentsScreen() {
  const documents = useLiveQuery(documentList);

  return (
    <Screen title={t('documents.title')}>
      <Link to="/documents/new" className={buttonClassName('primary', 'w-full')}>
        {t('documents.createNew')}
      </Link>
      {documents?.length === 0 && (
        <p className="py-10 text-center text-lg text-muted">{t('documents.empty')}</p>
      )}
      {documents && documents.length > 0 && <DocumentRows documents={documents} />}
    </Screen>
  );
}

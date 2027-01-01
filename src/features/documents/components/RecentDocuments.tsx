import { useLiveQuery } from 'dexie-react-hooks';
import { t } from '@/shared/lib/i18n';
import { documentList } from '../repository';
import { DocumentRows } from './DocumentRows';

const RECENT_COUNT = 3;

/** The latest documents for the home screen. Shows nothing before the first document. */
export function RecentDocuments() {
  const documents = useLiveQuery(documentList);
  if (!documents || documents.length === 0) return null;

  return (
    <section aria-labelledby="recent-heading">
      <h2 id="recent-heading" className="mb-4 text-xl font-semibold">
        {t('documents.recent')}
      </h2>
      <DocumentRows documents={documents.slice(0, RECENT_COUNT)} />
    </section>
  );
}

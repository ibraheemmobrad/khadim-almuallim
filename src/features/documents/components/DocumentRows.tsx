import { KIND_APPEARANCE } from '@/shared/catalog';
import type { DocumentRecord } from '@/shared/lib/schema';
import { ListRow } from '@/shared/ui';
import { documentSummaryText } from '../document-text';

export function DocumentRows({ documents }: { documents: DocumentRecord[] }) {
  return (
    <ul className="grid gap-3">
      {documents.map((document) => {
        const { KindIcon, tintClass } = KIND_APPEARANCE[document.kind];
        return (
          <ListRow
            key={document.id}
            to={`/documents/${document.id}`}
            title={document.title}
            description={documentSummaryText(document)}
            className="bg-surface"
            icon={
              <span className={`grid size-13 shrink-0 place-items-center rounded-2xl ${tintClass}`}>
                <KindIcon className="size-7" />
              </span>
            }
          />
        );
      })}
    </ul>
  );
}

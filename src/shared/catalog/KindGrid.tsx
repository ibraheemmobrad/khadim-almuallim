import { Link } from 'react-router';
import { t } from '@/shared/lib/i18n';
import { DOCUMENT_KINDS, KIND_APPEARANCE } from './document-kinds';

/** Links that start a new document of each kind. */
export function KindGrid() {
  return (
    <ul className="grid grid-cols-2 gap-3">
      {DOCUMENT_KINDS.map((kind) => {
        const { KindIcon, tintClass } = KIND_APPEARANCE[kind];
        return (
          <li key={kind}>
            <Link
              to={`/documents/new/${kind}`}
              className={`pressable flex h-full min-h-30 flex-col justify-between gap-3 rounded-4xl p-5 text-lg font-semibold ${tintClass}`}
            >
              <KindIcon className="size-9" />
              {t(`kinds.${kind}`)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import {
  ForwardIcon,
  QuickEntryIcon,
  Screen,
  StatusMessage,
  toastShow,
  useCloseScreen,
  type Status,
} from '@/shared/ui';
import {
  BLOCK_ICONS,
  EXERCISE_TYPES,
  GENERAL_TYPES,
  HUMANITIES_TYPES,
  LANGUAGE_TYPES,
  SCIENCE_TYPES,
  type BlockType,
} from '../../block-catalog';
import { lastOpenedBlockSet } from '../../last-opened-block';
import { WithDocument } from '../WithDocument';
import { newContentCreate } from '../../new-content';
import { draftRead } from '../../repository';
import { useBlockInsert } from './useBlockInsert';

const TILE_CLASSES =
  'pressable flex size-full min-h-26 flex-col items-start justify-between gap-3 rounded-4xl bg-surface p-5 text-lg font-semibold';

const GENERAL_GROUP = { titleKey: 'blocks.generalTypes', types: GENERAL_TYPES } as const;
const QUESTION_GROUP = { titleKey: 'blocks.questionTypes', types: EXERCISE_TYPES } as const;
const SUBJECT_GROUPS = [
  { titleKey: 'blocks.humanitiesTypes', types: HUMANITIES_TYPES },
  { titleKey: 'blocks.scienceTypes', types: SCIENCE_TYPES },
  { titleKey: 'blocks.languageTypes', types: LANGUAGE_TYPES },
] as const;

export function BlockAddScreen() {
  return <WithDocument>{(document) => <BlockTypeGrid document={document} />}</WithDocument>;
}

function BlockTypeGrid({ document }: { document: DocumentRecord }) {
  const documentPath = `/documents/${document.id}`;
  const navigate = useNavigate();
  const closeScreen = useCloseScreen(documentPath);
  const { insertBlock, search } = useBlockInsert(document.id);
  const isExercise = document.kind === 'exam' || document.kind === 'worksheet';
  const typeGroups = isExercise
    ? [QUESTION_GROUP, ...SUBJECT_GROUPS, GENERAL_GROUP]
    : [GENERAL_GROUP, ...SUBJECT_GROUPS, QUESTION_GROUP];
  const [status, setStatus] = useState<Status | null>(null);

  async function handleAdd(type: Exclude<BlockType, 'image'>): Promise<void> {
    setStatus(null);
    try {
      const block = await insertBlock(await newContentCreate(document, type));
      if (type === 'pageBreak') {
        // Nothing to write, so go straight back to the document.
        lastOpenedBlockSet(block.id);
        toastShow(t('blocks.pageBreakAdded'));
        closeScreen();
      } else {
        await navigate(`${documentPath}/blocks/${block.id}`, { replace: true });
      }
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <Screen title={t('blocks.addTitle')} backTo={documentPath}>
      {typeGroups.map(({ titleKey, types }) => (
        <section key={titleKey} aria-labelledby={titleKey}>
          <h2 id={titleKey} className="mb-4 text-xl font-semibold">
            {t(titleKey)}
          </h2>
          {titleKey === QUESTION_GROUP.titleKey && (
            <QuickEntryLink documentId={document.id} search={search} />
          )}
          <ul className="grid grid-cols-2 gap-3">
            {types.map((type) => (
              <li key={type}>
                {type === 'image' ? (
                  <Link to={`${documentPath}/add/image${search}`} replace className={TILE_CLASSES}>
                    <TileContent type={type} />
                  </Link>
                ) : (
                  <button
                    type="button"
                    className={TILE_CLASSES}
                    onClick={() => void handleAdd(type)}
                  >
                    <TileContent type={type} />
                  </button>
                )}
              </li>
            ))}
          </ul>
        </section>
      ))}
      <StatusMessage status={status} />
    </Screen>
  );
}

function QuickEntryLink({ documentId, search }: { documentId: string; search: string }) {
  const draft = useLiveQuery(() => draftRead(documentId), [documentId]);
  return (
    <Link
      to={`/documents/${documentId}/add/questions${search}`}
      replace
      className="pressable mb-3 flex min-h-18 items-center gap-4 rounded-4xl bg-tonal px-5 py-4 text-on-tonal"
    >
      <QuickEntryIcon />
      <span className="min-w-0 flex-1">
        <span className="block text-lg font-semibold">{t('quickEntry.title')}</span>{' '}
        <span className="block text-sm">
          {t(draft ? 'quickEntry.hasDraft' : 'quickEntry.description')}
        </span>
      </span>
      <ForwardIcon />
    </Link>
  );
}

function TileContent({ type }: { type: BlockType }) {
  const BlockIcon = BLOCK_ICONS[type];
  return (
    <>
      <span className="grid size-11 place-items-center rounded-2xl bg-tonal text-on-tonal">
        <BlockIcon />
      </span>
      {t(`blocks.${type}`)}
    </>
  );
}

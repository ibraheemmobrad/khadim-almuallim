import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { t } from '@/shared/lib/i18n';
import type { DocumentRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { Screen, StatusMessage, toastShow, useCloseScreen, type Status } from '@/shared/ui';
import { BLOCK_ICONS, BLOCK_TYPES, NEW_CONTENT, type BlockType } from '../../block-catalog';
import { lastOpenedBlockSet } from '../../last-opened-block';
import { WithDocument } from '../WithDocument';
import { useBlockInsert } from './useBlockInsert';

const TILE_CLASSES =
  'pressable flex size-full min-h-26 flex-col items-start justify-between gap-3 rounded-4xl bg-surface p-5 text-lg font-semibold';

export function BlockAddScreen() {
  return <WithDocument>{(document) => <BlockTypeGrid document={document} />}</WithDocument>;
}

function BlockTypeGrid({ document }: { document: DocumentRecord }) {
  const documentPath = `/documents/${document.id}`;
  const navigate = useNavigate();
  const closeScreen = useCloseScreen(documentPath);
  const { insertBlock, search } = useBlockInsert(document.id);
  const [status, setStatus] = useState<Status | null>(null);

  async function handleAdd(type: Exclude<BlockType, 'image'>): Promise<void> {
    setStatus(null);
    try {
      const block = await insertBlock(NEW_CONTENT[type]);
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
      <ul className="grid grid-cols-2 gap-3">
        {BLOCK_TYPES.map((type) => {
          const BlockIcon = BLOCK_ICONS[type];
          const tileContent = (
            <>
              <span className="grid size-11 place-items-center rounded-2xl bg-tonal text-on-tonal">
                <BlockIcon />
              </span>
              {t(`blocks.${type}`)}
            </>
          );
          return (
            <li key={type}>
              {type === 'image' ? (
                <Link to={`${documentPath}/add/image${search}`} replace className={TILE_CLASSES}>
                  {tileContent}
                </Link>
              ) : (
                <button type="button" className={TILE_CLASSES} onClick={() => void handleAdd(type)}>
                  {tileContent}
                </button>
              )}
            </li>
          );
        })}
      </ul>
      <StatusMessage status={status} />
    </Screen>
  );
}

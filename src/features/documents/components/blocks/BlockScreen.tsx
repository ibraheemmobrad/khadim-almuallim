import { useLiveQuery } from 'dexie-react-hooks';
import { useEffect, useState } from 'react';
import { Link, useNavigate, useParams } from 'react-router';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import type { BlockRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import {
  Button,
  buttonClassName,
  Dialog,
  Screen,
  StatusMessage,
  toastShow,
  useCloseScreen,
  type Status,
} from '@/shared/ui';
import { isEditableContent, type EditableContent } from '../../block-catalog';
import { lastOpenedBlockSet } from '../../last-opened-block';
import { isQuestion, similarQuestionCreate, type QuestionContent } from '../../question';
import {
  blockCreate,
  blockDelete,
  blockMove,
  blockRead,
  blockUpdate,
  documentBlockList,
  type MoveDirection,
} from '../../repository';
import { useAutosave } from '../../useAutosave';
import { AutosaveStatus } from './AutosaveStatus';
import { BlockFields } from './BlockFields';
import { addPath } from './useBlockInsert';

export function BlockScreen() {
  const { documentId = '', blockId = '' } = useParams();
  const block = useLiveQuery(async () => (await blockRead(blockId)) ?? null, [blockId]);
  const documentPath = `/documents/${documentId}`;

  if (block === undefined) return null;
  if (!block || !isEditableContent(block.content)) {
    return (
      <Screen title={t('blocks.notFound')} backTo={documentPath}>
        <p>{t('blocks.notFoundHint')}</p>
        <Link to={documentPath} replace className={buttonClassName('primary')}>
          {t('blocks.openDocument')}
        </Link>
      </Screen>
    );
  }
  return <BlockEditor key={block.id} block={block} initialContent={block.content} />;
}

interface BlockEditorProps {
  block: BlockRecord;
  initialContent: EditableContent;
}

function BlockEditor({ block, initialContent }: BlockEditorProps) {
  const { id, documentId } = block;
  const documentPath = `/documents/${documentId}`;
  const navigate = useNavigate();
  const closeScreen = useCloseScreen(documentPath);
  const blocks = useLiveQuery(() => documentBlockList(documentId), [documentId]);
  const [content, setContent] = useState(initialContent);
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const { autosaver, autosaveState } = useAutosave((value: EditableContent) =>
    blockUpdate(id, value),
  );

  useEffect(() => {
    lastOpenedBlockSet(id);
  }, [id]);

  const typeName = t(`blocks.${content.type}`);
  const count = blocks?.length ?? 0;
  const index = blocks?.findIndex((item) => item.id === id) ?? -1;

  function positionText(blockIndex: number): string {
    return t('blocks.position', {
      position: formatNumber(blockIndex + 1),
      count: formatNumber(count),
    });
  }

  async function handleMove(direction: MoveDirection): Promise<void> {
    setStatus(null);
    try {
      if (!(await blockMove(id, direction))) return;
      const movedIndex = direction === 'up' ? index - 1 : index + 1;
      setStatus({
        tone: 'success',
        text: t('blocks.moved', { position: positionText(movedIndex) }),
      });
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  async function handleSimilarAdd(question: QuestionContent): Promise<void> {
    setStatus(null);
    try {
      const similar = await blockCreate(
        block.sectionId,
        similarQuestionCreate(question),
        block.position + 1,
      );
      await navigate(`${documentPath}/blocks/${similar.id}`, { replace: true });
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  async function handleDelete(): Promise<void> {
    setIsConfirmingDelete(false);
    autosaver.cancel();
    try {
      await blockDelete(id);
      lastOpenedBlockSet(null);
      toastShow(t('blocks.deleted'));
      closeScreen();
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <Screen title={typeName} backTo={documentPath}>
      <div className="card space-y-6 bg-surface">
        <BlockFields
          content={content}
          onChange={(nextContent) => {
            setContent(nextContent);
            autosaver.schedule(nextContent);
          }}
        />
        {content.type !== 'pageBreak' && <AutosaveStatus state={autosaveState} />}
      </div>

      <div className="grid gap-3">
        {isQuestion(content) && (
          <Button onClick={() => void handleSimilarAdd(content)}>
            {t('questions.addSimilar')}
          </Button>
        )}
        <Link
          to={addPath(documentId, id)}
          replace
          className={buttonClassName(isQuestion(content) ? 'tonal' : 'primary')}
        >
          {t('blocks.addAfter')}
        </Link>
        <Button variant="tonal" onClick={closeScreen}>
          {t('blocks.done')}
        </Button>
      </div>

      {blocks && index >= 0 && (
        <section aria-labelledby="position-heading" className="card bg-surface">
          <h2 id="position-heading" className="text-lg font-semibold">
            {positionText(index)}
          </h2>
          <div className="mt-4 grid grid-cols-2 gap-3">
            <Button
              variant="tonal"
              aria-disabled={index === 0}
              onClick={() => void handleMove('up')}
              className="px-3 aria-disabled:opacity-60"
            >
              {t('blocks.moveUp')}
            </Button>
            <Button
              variant="tonal"
              aria-disabled={index === count - 1}
              onClick={() => void handleMove('down')}
              className="px-3 aria-disabled:opacity-60"
            >
              {t('blocks.moveDown')}
            </Button>
          </div>
          <StatusMessage status={status} />
        </section>
      )}

      <Button
        variant="danger"
        onClick={() => {
          setIsConfirmingDelete(true);
        }}
      >
        {t('blocks.delete')}
      </Button>

      {isConfirmingDelete && (
        <Dialog
          title={t('blocks.deleteTitle')}
          onClose={() => {
            setIsConfirmingDelete(false);
          }}
        >
          <p>{t('blocks.deleteWarning', { type: typeName })}</p>
          <div className="mt-6 grid gap-3">
            <Button
              variant="tonal"
              onClick={() => {
                setIsConfirmingDelete(false);
              }}
            >
              {t('documents.cancel')}
            </Button>
            <Button variant="danger" onClick={() => void handleDelete()}>
              {t('documents.deleteConfirm')}
            </Button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}

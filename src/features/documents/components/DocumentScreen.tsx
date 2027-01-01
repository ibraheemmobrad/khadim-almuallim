import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { KIND_APPEARANCE } from '@/shared/catalog';
import { formatDate } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { TITLE_MAX_LENGTH, type DocumentRecord } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import {
  Button,
  buttonClassName,
  Dialog,
  MoreIcon,
  PrintIcon,
  Screen,
  StatusMessage,
  toastShow,
  useCloseScreen,
  type Status,
} from '@/shared/ui';
import { documentSummaryText } from '../document-text';
import { documentDelete, documentDuplicate } from '../repository';
import { BlockOutline } from './blocks/BlockOutline';
import { ChapterList } from './ChapterList';
import { LessonRows } from './LessonRows';
import { WithDocument } from './WithDocument';

export function DocumentScreen() {
  return (
    <WithDocument>
      {(document) => <DocumentView key={document.id} document={document} />}
    </WithDocument>
  );
}

function DocumentView({ document }: { document: DocumentRecord }) {
  const navigate = useNavigate();
  const closeScreen = useCloseScreen('/documents');
  const [openDialog, setOpenDialog] = useState<'options' | 'delete' | null>(null);
  const [status, setStatus] = useState<Status | null>(null);
  const { KindIcon, tintClass } = KIND_APPEARANCE[document.kind];

  function closeDialog(): void {
    setOpenDialog(null);
  }

  async function runAction(action: () => Promise<void>): Promise<void> {
    closeDialog();
    setStatus(null);
    try {
      await action();
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  async function handleDuplicate(): Promise<void> {
    const copyTitle = t('documents.copyTitle', { title: document.title });
    const copy = await documentDuplicate(document.id, copyTitle.slice(0, TITLE_MAX_LENGTH));
    toastShow(t('documents.duplicated'));
    await navigate(`/documents/${copy.id}`, { replace: true });
  }

  async function handleDelete(): Promise<void> {
    await documentDelete(document.id);
    toastShow(t('documents.deleted'));
    closeScreen();
  }

  return (
    <Screen
      title={document.title}
      backTo="/documents"
      action={
        <button
          type="button"
          aria-label={t('documents.options')}
          aria-haspopup="dialog"
          onClick={() => {
            setOpenDialog('options');
          }}
          className="pressable grid size-12 place-items-center rounded-full bg-surface text-primary-strong"
        >
          <MoreIcon />
        </button>
      }
    >
      <section className={`card flex items-center gap-5 ${tintClass}`}>
        <KindIcon className="size-10 shrink-0" />
        <div className="min-w-0">
          <p className="font-semibold wrap-break-word">{documentSummaryText(document)}</p>
          <p className="text-sm">
            {t('documents.changedAt', { date: formatDate(document.updatedAt) })}
          </p>
        </div>
      </section>
      <Link to={`/documents/${document.id}/export`} className={buttonClassName('tonal')}>
        <PrintIcon />
        {t('paper.open')}
      </Link>
      <StatusMessage status={status} />
      {document.kind === 'lessonPlan' && <LessonRows document={document} />}
      {document.kind === 'book' ? (
        <ChapterList document={document} />
      ) : (
        <BlockOutline
          documentId={document.id}
          purpose={document.kind === 'lessonPlan' ? 'lesson' : 'main'}
        />
      )}

      {openDialog === 'options' && (
        <Dialog key="options" title={t('documents.options')} onClose={closeDialog}>
          <div className="mt-5 grid gap-3">
            <Link to={`/documents/${document.id}/details`} className={buttonClassName('primary')}>
              {t('documents.editDetails')}
            </Link>
            <Button variant="tonal" onClick={() => void runAction(handleDuplicate)}>
              {t('documents.duplicate')}
            </Button>
            <Button
              variant="danger"
              onClick={() => {
                setOpenDialog('delete');
              }}
            >
              {t('documents.delete')}
            </Button>
            <Button variant="tonal" onClick={closeDialog}>
              {t('documents.close')}
            </Button>
          </div>
        </Dialog>
      )}
      {openDialog === 'delete' && (
        <Dialog key="delete" title={t('documents.deleteTitle')} onClose={closeDialog}>
          <p className="wrap-break-word">
            {t('documents.deleteWarning', { title: document.title })}
          </p>
          <div className="mt-6 grid gap-3">
            <Button variant="tonal" onClick={closeDialog}>
              {t('documents.cancel')}
            </Button>
            <Button variant="danger" onClick={() => void runAction(handleDelete)}>
              {t('documents.deleteConfirm')}
            </Button>
          </div>
        </Dialog>
      )}
    </Screen>
  );
}

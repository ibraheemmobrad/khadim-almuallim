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
  Screen,
  StatusMessage,
  toastShow,
  useCloseScreen,
  type Status,
} from '@/shared/ui';
import { documentSummaryText } from '../document-text';
import { documentDelete, documentDuplicate } from '../repository';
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
  const [isConfirmingDelete, setIsConfirmingDelete] = useState(false);
  const [status, setStatus] = useState<Status | null>(null);
  const { KindIcon, tintClass } = KIND_APPEARANCE[document.kind];

  async function runAction(action: () => Promise<void>): Promise<void> {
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
    setIsConfirmingDelete(false);
    await documentDelete(document.id);
    toastShow(t('documents.deleted'));
    closeScreen();
  }

  return (
    <Screen title={document.title} backTo="/documents">
      <section className={`card flex items-center gap-5 ${tintClass}`}>
        <KindIcon className="size-12 shrink-0" />
        <div className="min-w-0">
          <p className="text-lg font-semibold wrap-break-word">{documentSummaryText(document)}</p>
          <p>{t('documents.changedAt', { date: formatDate(document.updatedAt) })}</p>
        </div>
      </section>
      <p className="text-muted">{t('documents.contentSoon')}</p>
      <div className="grid gap-3">
        <Link to={`/documents/${document.id}/details`} className={buttonClassName('primary')}>
          {t('documents.editDetails')}
        </Link>
        <Button variant="tonal" onClick={() => void runAction(handleDuplicate)}>
          {t('documents.duplicate')}
        </Button>
        <Button
          variant="danger"
          onClick={() => {
            setIsConfirmingDelete(true);
          }}
        >
          {t('documents.delete')}
        </Button>
      </div>
      <StatusMessage status={status} />
      {isConfirmingDelete && (
        <Dialog
          title={t('documents.deleteTitle')}
          onClose={() => {
            setIsConfirmingDelete(false);
          }}
        >
          <p className="wrap-break-word">
            {t('documents.deleteWarning', { title: document.title })}
          </p>
          <div className="mt-6 grid gap-3">
            <Button
              variant="tonal"
              onClick={() => {
                setIsConfirmingDelete(false);
              }}
            >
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

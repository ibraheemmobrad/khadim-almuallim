import { useState } from 'react';
import type { Backup } from '@/shared/lib/backup';
import { formatDate, formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { Button, Dialog } from '@/shared/ui';

interface ImportDialogProps {
  backup: Backup;
  onCancel: () => void;
  onMerge: () => void;
  onReplace: () => void;
}

/** Asks how to restore, with a second question before anything is deleted. */
export function ImportDialog({ backup, onCancel, onMerge, onReplace }: ImportDialogProps) {
  const [isConfirmingReplace, setIsConfirmingReplace] = useState(false);

  if (isConfirmingReplace) {
    return (
      <Dialog key="replace" title={t('backup.replaceTitle')} onClose={onCancel}>
        <p>{t('backup.replaceWarning')}</p>
        <div className="mt-6 grid gap-3">
          <Button variant="tonal" onClick={onCancel}>
            {t('backup.cancel')}
          </Button>
          <Button variant="danger" onClick={onReplace}>
            {t('backup.replaceConfirm')}
          </Button>
        </div>
      </Dialog>
    );
  }

  return (
    <Dialog key="choose" title={t('backup.confirmTitle')} onClose={onCancel}>
      <p>{t('backup.fileDate', { date: formatDate(backup.exportedAt) })}</p>
      <p>{t('backup.fileDocuments', { count: formatNumber(backup.data.documents.length) })}</p>
      <p className="mt-3 text-muted">{t('backup.mergeExplanation')}</p>
      <div className="mt-6 grid gap-3">
        <Button onClick={onMerge}>{t('backup.merge')}</Button>
        <Button
          variant="tonal"
          onClick={() => {
            setIsConfirmingReplace(true);
          }}
        >
          {t('backup.replace')}
        </Button>
        <Button variant="tonal" onClick={onCancel}>
          {t('backup.cancel')}
        </Button>
      </div>
    </Dialog>
  );
}

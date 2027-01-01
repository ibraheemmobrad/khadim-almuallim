import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { profileLastBackupSave, profileRead } from '@/features/profile';
import { backupExport } from '@/shared/lib/backup';
import { textFileDownload } from '@/shared/lib/download';
import { t } from '@/shared/lib/i18n';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { Button, StatusMessage, type Status } from '@/shared/ui';
import { lastBackupText } from '../last-backup-text';

const ISO_DATE_LENGTH = 10;

export function ExportSection() {
  const profile = useLiveQuery(profileRead);
  const [status, setStatus] = useState<Status | null>(null);

  async function handleExport(): Promise<void> {
    setStatus(null);
    try {
      const { text, exportedAt } = await backupExport();
      const date = exportedAt.slice(0, ISO_DATE_LENGTH);
      textFileDownload(`khadim-almuallim-backup-${date}.json`, text, 'application/json');
      await profileLastBackupSave(exportedAt);
      setStatus({ tone: 'success', text: t('backup.exportDone') });
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <section aria-labelledby="export-heading" className="card bg-surface">
      <h2 id="export-heading" className="text-xl font-semibold">
        {t('backup.exportTitle')}
      </h2>
      <p className="mt-2 text-muted">{t('backup.exportIntro')}</p>
      {profile && <p className="mt-3 font-medium">{lastBackupText(profile.lastBackupAt)}</p>}
      <Button className="mt-5 w-full" onClick={() => void handleExport()}>
        {t('backup.exportButton')}
      </Button>
      <StatusMessage status={status} />
    </section>
  );
}

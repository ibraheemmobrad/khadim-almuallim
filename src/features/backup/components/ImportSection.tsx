import { useState, type ChangeEvent } from 'react';
import {
  BackupError,
  backupImportMerging,
  backupImportReplacing,
  backupParse,
  type Backup,
  type BackupErrorReason,
} from '@/shared/lib/backup';
import { t, type MessageKey } from '@/shared/lib/i18n';
import { storageErrorMessageKey, storagePersistRequest } from '@/shared/lib/storage';
import { FileButton, StatusMessage, type Status } from '@/shared/ui';
import { ImportDialog } from './ImportDialog';

const ERROR_MESSAGE_KEYS: Record<BackupErrorReason, MessageKey> = {
  notBackup: 'backup.errorNotBackup',
  newerVersion: 'backup.errorNewerVersion',
  damaged: 'backup.errorDamaged',
};

function errorStatus(error: unknown): Status {
  const messageKey =
    error instanceof BackupError ? ERROR_MESSAGE_KEYS[error.reason] : storageErrorMessageKey(error);
  return { tone: 'error', text: t(messageKey) };
}

export function ImportSection() {
  const [backup, setBackup] = useState<Backup | null>(null);
  const [status, setStatus] = useState<Status | null>(null);

  async function handleFileChange(event: ChangeEvent<HTMLInputElement>): Promise<void> {
    const input = event.currentTarget;
    const file = input.files?.[0];
    if (!file) return;
    setStatus(null);
    try {
      setBackup(backupParse(await file.text()));
    } catch (error) {
      setStatus(errorStatus(error));
    }
    // Lets the user pick the same file again after an error or a cancel.
    input.value = '';
  }

  async function handleImport(importBackup: (backup: Backup) => Promise<void>): Promise<void> {
    if (!backup) return;
    setBackup(null);
    try {
      await importBackup(backup);
      void storagePersistRequest();
      setStatus({ tone: 'success', text: t('backup.importDone') });
    } catch (error) {
      setStatus(errorStatus(error));
    }
  }

  return (
    <section aria-labelledby="import-heading" className="card bg-surface">
      <h2 id="import-heading" className="text-xl font-semibold">
        {t('backup.importTitle')}
      </h2>
      <p id="import-intro" className="mt-2 text-muted">
        {t('backup.importIntro')}
      </p>
      <FileButton
        label={t('backup.importChoose')}
        accept=".json,application/json"
        aria-describedby="import-intro"
        className="mt-5"
        onChange={(event) => void handleFileChange(event)}
      />
      <StatusMessage status={status} />
      {backup && (
        <ImportDialog
          backup={backup}
          onCancel={() => {
            setBackup(null);
          }}
          onMerge={() => void handleImport(backupImportMerging)}
          onReplace={() => void handleImport(backupImportReplacing)}
        />
      )}
    </section>
  );
}

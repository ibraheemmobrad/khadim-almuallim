import { formatDate } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';

const REMINDER_AFTER_MS = 30 * 24 * 60 * 60 * 1000;

/** Describes the last backup, with a gentle reminder when it is old. */
export function lastBackupText(lastBackupAt: string | null, now = new Date()): string {
  if (!lastBackupAt) return t('backup.never');
  const age = now.getTime() - new Date(lastBackupAt).getTime();
  return t(age > REMINDER_AFTER_MS ? 'backup.overdue' : 'backup.last', {
    date: formatDate(lastBackupAt),
  });
}

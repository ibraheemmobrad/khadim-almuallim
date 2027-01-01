import { useLiveQuery } from 'dexie-react-hooks';
import { lastBackupText } from '@/features/backup';
import { profileRead } from '@/features/profile';
import { t } from '@/shared/lib/i18n';
import { BackupIcon, ListRow, PersonIcon } from '@/shared/ui';

export function YourDataCard() {
  const profile = useLiveQuery(profileRead);
  const teacherName = profile?.teacherName ?? '';

  return (
    <section aria-labelledby="data-heading" className="card bg-surface">
      <h2 id="data-heading" className="text-xl font-semibold">
        {t('settings.yourData')}
      </h2>
      <ul className="mt-4 grid gap-2">
        <ListRow
          className="bg-background"
          to="/profile"
          icon={<PersonIcon />}
          title={t('settings.profileLink')}
          description={teacherName === '' ? t('settings.profileHint') : teacherName}
        />
        <ListRow
          className="bg-background"
          to="/backup"
          icon={<BackupIcon />}
          title={t('settings.backupLink')}
          description={profile ? lastBackupText(profile.lastBackupAt) : ''}
        />
      </ul>
    </section>
  );
}

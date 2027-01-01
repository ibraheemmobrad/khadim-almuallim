import { useLiveQuery } from 'dexie-react-hooks';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { lastBackupText } from '@/features/backup';
import { profileRead } from '@/features/profile';
import { t } from '@/shared/lib/i18n';
import { BackupIcon, ForwardIcon, PersonIcon } from '@/shared/ui';

interface RowProps {
  to: string;
  icon: ReactNode;
  title: string;
  description: string;
}

function Row({ to, icon, title, description }: RowProps) {
  return (
    <li>
      <Link
        to={to}
        className="pressable flex min-h-18 items-center gap-4 rounded-3xl bg-background px-4 py-3"
      >
        {icon}
        <span className="flex-1">
          <span className="block font-semibold">{title}</span>
          <span className="block text-sm text-muted">{description}</span>
        </span>
        <ForwardIcon />
      </Link>
    </li>
  );
}

export function YourDataCard() {
  const profile = useLiveQuery(profileRead);
  const teacherName = profile?.teacherName ?? '';

  return (
    <section aria-labelledby="data-heading" className="card bg-surface">
      <h2 id="data-heading" className="text-xl font-semibold">
        {t('settings.yourData')}
      </h2>
      <ul className="mt-4 grid gap-2">
        <Row
          to="/profile"
          icon={<PersonIcon />}
          title={t('settings.profileLink')}
          description={teacherName === '' ? t('settings.profileHint') : teacherName}
        />
        <Row
          to="/backup"
          icon={<BackupIcon />}
          title={t('settings.backupLink')}
          description={profile ? lastBackupText(profile.lastBackupAt) : ''}
        />
      </ul>
    </section>
  );
}

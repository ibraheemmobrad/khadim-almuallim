import { useLiveQuery } from 'dexie-react-hooks';
import { t } from '@/shared/lib/i18n';
import { Screen } from '@/shared/ui';
import { profileRead } from '../repository';
import { LogoSection } from './LogoSection';
import { ProfileForm } from './ProfileForm';

export function ProfileScreen() {
  const profile = useLiveQuery(profileRead);

  return (
    <Screen title={t('profile.title')} backTo="/settings">
      <p className="text-muted">{t('profile.intro')}</p>
      {profile && <ProfileForm profile={profile} />}
      <LogoSection />
    </Screen>
  );
}

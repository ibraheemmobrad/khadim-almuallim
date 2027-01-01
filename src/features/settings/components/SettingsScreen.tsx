import { t } from '@/shared/lib/i18n';
import { Screen } from '@/shared/ui';
import { AboutCard } from './AboutCard';
import { ThemePicker } from './ThemePicker';
import { YourDataCard } from './YourDataCard';

export function SettingsScreen() {
  return (
    <Screen title={t('settings.title')}>
      <YourDataCard />
      <ThemePicker />
      <AboutCard />
    </Screen>
  );
}

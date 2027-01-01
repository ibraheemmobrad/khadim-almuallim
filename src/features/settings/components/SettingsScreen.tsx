import { t } from '@/shared/lib/i18n';
import { usePwaStatus } from '@/shared/pwa';
import { Button, Screen } from '@/shared/ui';
import { ThemePicker } from './ThemePicker';

export function SettingsScreen() {
  const { hasUpdate, isOfflineReady, updateApply } = usePwaStatus();

  return (
    <Screen title={t('settings.title')}>
      <ThemePicker />

      <section aria-labelledby="about-heading" className="card bg-surface">
        <h2 id="about-heading" className="text-xl font-semibold">
          {t('settings.about')}
        </h2>
        <dl className="mt-4 space-y-4">
          <div>
            <dt className="text-sm text-muted">{t('settings.offlineLabel')}</dt>
            <dd>{t(isOfflineReady ? 'settings.offlineReady' : 'settings.offlinePending')}</dd>
          </div>
          <div>
            <dt className="text-sm text-muted">{t('settings.versionLabel')}</dt>
            <dd>{__APP_VERSION__}</dd>
          </div>
        </dl>
        {hasUpdate && (
          <Button className="mt-5 w-full" onClick={updateApply}>
            {t('pwa.update')}
          </Button>
        )}
      </section>
    </Screen>
  );
}

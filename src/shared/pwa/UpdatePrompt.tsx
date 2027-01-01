import { useRegisterSW } from 'virtual:pwa-register/react';
import { t } from '@/shared/lib/i18n';
import { Button } from '@/shared/ui';

/** Announces a waiting update, or that the app can now work offline. Never reloads by itself. */
export function UpdatePrompt() {
  const {
    needRefresh: [needRefresh],
    offlineReady: [offlineReady, setOfflineReady],
    updateServiceWorker,
  } = useRegisterSW();

  return (
    <div role="status" aria-live="polite" className="print:hidden">
      {needRefresh && (
        <div className="snackbar">
          <p>{t('pwa.updateAvailable')}</p>
          <Button variant="tonal" onClick={() => void updateServiceWorker(true)}>
            {t('pwa.update')}
          </Button>
        </div>
      )}
      {!needRefresh && offlineReady && (
        <div className="snackbar">
          <p>{t('pwa.offlineReady')}</p>
          <Button
            variant="tonal"
            onClick={() => {
              setOfflineReady(false);
            }}
          >
            {t('pwa.dismiss')}
          </Button>
        </div>
      )}
    </div>
  );
}

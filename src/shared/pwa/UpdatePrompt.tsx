import { useState } from 'react';
import { t } from '@/shared/lib/i18n';
import { Button } from '@/shared/ui';
import { usePwaStatus } from './usePwaStatus';

/** Announces a waiting update, or that the app can now work offline. Never reloads by itself. */
export function UpdatePrompt() {
  const { hasUpdate, isFirstOfflineReady, offlineReadyDismiss, updateApply } = usePwaStatus();
  const [isPostponed, setIsPostponed] = useState(false);
  const isUpdateShown = hasUpdate && !isPostponed;

  return (
    <div role="status" aria-live="polite" className="print:hidden">
      {isUpdateShown && (
        <div className="snackbar">
          <p>{t('pwa.updateAvailable')}</p>
          <div className="flex flex-wrap gap-2">
            <Button variant="tonal" onClick={updateApply}>
              {t('pwa.update')}
            </Button>
            <Button
              variant="onDark"
              onClick={() => {
                setIsPostponed(true);
              }}
            >
              {t('pwa.later')}
            </Button>
          </div>
        </div>
      )}
      {!isUpdateShown && isFirstOfflineReady && (
        <div className="snackbar">
          <p>{t('pwa.offlineReady')}</p>
          <Button variant="tonal" onClick={offlineReadyDismiss}>
            {t('pwa.dismiss')}
          </Button>
        </div>
      )}
    </div>
  );
}

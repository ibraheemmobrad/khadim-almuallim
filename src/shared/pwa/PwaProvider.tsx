import { useEffect, useState, type ReactNode } from 'react';
import { useRegisterSW } from 'virtual:pwa-register/react';
import { PwaStatusContext } from './usePwaStatus';

/** An installed app can stay open for days, so look for a new version on every return to it. */
function checkForUpdatesOnReturn(registration: ServiceWorkerRegistration): void {
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState !== 'visible' || !navigator.onLine) return;
    registration.update().catch((error: unknown) => {
      // A weak connection is expected here, and the next return to the app tries again.
      console.warn('Update check failed', error);
    });
  });
}

export function PwaProvider({ children }: { children: ReactNode }) {
  const [isOfflineReady, setIsOfflineReady] = useState(false);
  const {
    needRefresh: [hasUpdate],
    offlineReady: [isFirstOfflineReady, setIsFirstOfflineReady],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW: (_scriptUrl, registration) => {
      if (registration) checkForUpdatesOnReturn(registration);
    },
  });

  useEffect(() => {
    if (!('serviceWorker' in navigator)) return;
    void navigator.serviceWorker.ready.then(() => {
      setIsOfflineReady(true);
    });
  }, []);

  return (
    <PwaStatusContext
      value={{
        hasUpdate,
        isOfflineReady,
        isFirstOfflineReady,
        offlineReadyDismiss: () => {
          setIsFirstOfflineReady(false);
        },
        updateApply: () => void updateServiceWorker(true),
      }}
    >
      {children}
    </PwaStatusContext>
  );
}

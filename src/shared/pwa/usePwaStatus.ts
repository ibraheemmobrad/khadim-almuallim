import { createContext, useContext } from 'react';

export interface PwaStatus {
  hasUpdate: boolean;
  /** The app finished downloading and works without internet. */
  isOfflineReady: boolean;
  /** True once, right after the first install of the service worker. */
  isFirstOfflineReady: boolean;
  offlineReadyDismiss: () => void;
  /** Activates the waiting version and reloads. Call only from a user action. */
  updateApply: () => void;
}

export const PwaStatusContext = createContext<PwaStatus | null>(null);

export function usePwaStatus(): PwaStatus {
  const status = useContext(PwaStatusContext);
  if (!status) throw new Error('usePwaStatus must be used inside PwaProvider');
  return status;
}

import { useSyncExternalStore } from 'react';
import { toastRead, toastSubscribe } from './toast-store';

export function Toast() {
  const message = useSyncExternalStore(toastSubscribe, toastRead);
  return (
    <div role="status" aria-live="polite" className="print:hidden">
      {message && <p className="snackbar pointer-events-none">{message}</p>}
    </div>
  );
}

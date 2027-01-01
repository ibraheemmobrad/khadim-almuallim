import { useSyncExternalStore } from 'react';

const STANDALONE_QUERY = '(display-mode: standalone)';

function subscribe(onChange: () => void): () => void {
  const query = window.matchMedia(STANDALONE_QUERY);
  query.addEventListener('change', onChange);
  return () => {
    query.removeEventListener('change', onChange);
  };
}

function isStandalone(): boolean {
  // Safari on iPhone reports an installed app through navigator.standalone.
  const isIosStandalone = 'standalone' in navigator && navigator.standalone === true;
  return isIosStandalone || window.matchMedia(STANDALONE_QUERY).matches;
}

/** True when the app runs from the home screen instead of a browser tab. */
export function useStandalone(): boolean {
  return useSyncExternalStore(subscribe, isStandalone);
}

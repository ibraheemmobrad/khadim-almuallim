/** Chromium only; not part of the standard DOM types. */
interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<unknown>;
}

export type InstallStatus = 'unavailable' | 'available' | 'installed';

let deferredPrompt: BeforeInstallPromptEvent | null = null;
let status: InstallStatus = 'unavailable';
const listeners = new Set<() => void>();

function setStatus(nextStatus: InstallStatus): void {
  status = nextStatus;
  for (const listener of listeners) listener();
}

// The browser may fire this before React renders, so the module listens from the start.
window.addEventListener('beforeinstallprompt', (event) => {
  event.preventDefault();
  deferredPrompt = event as BeforeInstallPromptEvent;
  setStatus('available');
});

window.addEventListener('appinstalled', () => {
  deferredPrompt = null;
  setStatus('installed');
});

export function installStatusSubscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function installStatusRead(): InstallStatus {
  return status;
}

/** Opens the browser's install window. The browser allows one use per captured event. */
export async function installPromptOpen(): Promise<void> {
  const prompt = deferredPrompt;
  if (!prompt) return;
  deferredPrompt = null;
  await prompt.prompt();
  if (installStatusRead() === 'available') setStatus('unavailable');
}

export function isIosBrowser(): boolean {
  const isIpadAsDesktop = navigator.userAgent.includes('Macintosh') && navigator.maxTouchPoints > 1;
  return /iPhone|iPad|iPod/.test(navigator.userAgent) || isIpadAsDesktop;
}

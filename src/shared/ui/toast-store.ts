const VISIBLE_MS = 6000;

let message = '';
let hideTimer: ReturnType<typeof setTimeout> | undefined;
const listeners = new Set<() => void>();

function messageSet(nextMessage: string): void {
  message = nextMessage;
  for (const listener of listeners) listener();
}

/** Shows a short confirmation that survives moving to another screen. Not for errors. */
export function toastShow(text: string): void {
  clearTimeout(hideTimer);
  messageSet(text);
  hideTimer = setTimeout(() => {
    messageSet('');
  }, VISIBLE_MS);
}

export function toastSubscribe(listener: () => void): () => void {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

export function toastRead(): string {
  return message;
}

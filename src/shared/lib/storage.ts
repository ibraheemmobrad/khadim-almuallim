import type { MessageKey } from './i18n';
import { z } from './schema';

export interface StorageStatus {
  /** The browser promised not to clear the data on its own. Null when it cannot tell. */
  isPersisted: boolean | null;
  usedBytes: number | null;
}

/** Asks the browser to keep the data. Call after a meaningful save; repeated calls are harmless. */
export async function storagePersistRequest(): Promise<void> {
  // Missing in older browsers, where saving still works without the promise.
  if (!('storage' in navigator) || !('persist' in navigator.storage)) return;
  if (!(await navigator.storage.persisted())) await navigator.storage.persist();
}

export async function storageStatusRead(): Promise<StorageStatus> {
  if (!('storage' in navigator) || !('persisted' in navigator.storage)) {
    return { isPersisted: null, usedBytes: null };
  }
  const [isPersisted, estimate] = await Promise.all([
    navigator.storage.persisted(),
    navigator.storage.estimate(),
  ]);
  return { isPersisted, usedBytes: estimate.usage ?? null };
}

function isQuotaError(error: unknown): boolean {
  if (!(error instanceof Error)) return false;
  // Dexie wraps the browser's error when a transaction is aborted.
  const cause = 'inner' in error ? error.inner : undefined;
  return error.name === 'QuotaExceededError' || (cause !== error && isQuotaError(cause));
}

/** Turns a failed read or write into a message the teacher can act on. */
export function storageErrorMessageKey(error: unknown): MessageKey {
  if (isQuotaError(error)) return 'storage.errorQuota';
  if (error instanceof z.ZodError) return 'storage.errorInvalid';
  return 'storage.errorFailed';
}

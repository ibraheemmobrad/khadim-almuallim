import { t, type MessageKey } from '@/shared/lib/i18n';
import { z } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { StatusMessage } from '@/shared/ui';
import type { AutosaveState } from '../../autosaver';

const STATE_MESSAGE_KEYS = {
  idle: 'blocks.autosave',
  saving: 'blocks.saving',
  saved: 'blocks.saved',
} as const satisfies Record<string, MessageKey>;

function failureMessageKey(error: unknown): MessageKey {
  // Editors only produce valid content, apart from texts beyond the length limit.
  return error instanceof z.ZodError ? 'blocks.tooLong' : storageErrorMessageKey(error);
}

/** Failures are announced. Successful saves are only shown, or they would interrupt dictation. */
export function AutosaveStatus({ state }: { state: AutosaveState }) {
  const hasFailed = state.name === 'failed';
  return (
    <div>
      {!hasFailed && <p className="text-sm text-muted">{t(STATE_MESSAGE_KEYS[state.name])}</p>}
      <StatusMessage
        status={hasFailed ? { tone: 'error', text: t(failureMessageKey(state.error)) } : null}
      />
    </div>
  );
}

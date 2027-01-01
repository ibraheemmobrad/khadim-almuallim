const DELAY_MS = 500;

export type AutosaveState =
  { name: 'idle' | 'saving' | 'saved' } | { name: 'failed'; error: unknown };

/** Saves the latest value shortly after the last change, one save at a time and in order. */
export class Autosaver<T> {
  readonly #save: (value: T) => Promise<void>;
  readonly #onStateChange: (state: AutosaveState) => void;
  #pending: { value: T } | null = null;
  #timer: ReturnType<typeof setTimeout> | undefined;
  #queue: Promise<void> = Promise.resolve();

  constructor(save: (value: T) => Promise<void>, onStateChange: (state: AutosaveState) => void) {
    this.#save = save;
    this.#onStateChange = onStateChange;
  }

  schedule(value: T): void {
    this.#pending = { value };
    clearTimeout(this.#timer);
    this.#timer = setTimeout(() => void this.flush(), DELAY_MS);
    this.#onStateChange({ name: 'saving' });
  }

  /**
   * Saves now, and tells whether everything is saved. Never rejects: a failed value is reported and
   * kept for the next attempt.
   */
  flush(): Promise<boolean> {
    clearTimeout(this.#timer);
    this.#queue = this.#queue.then(() => this.#savePending());
    return this.#queue.then(() => !this.#hasPending());
  }

  /** Forgets unsaved changes, because what they belong to is about to be deleted. */
  cancel(): void {
    clearTimeout(this.#timer);
    this.#pending = null;
  }

  async #savePending(): Promise<void> {
    const saving = this.#pending;
    if (!saving) return;
    this.#pending = null;
    try {
      await this.#save(saving.value);
      if (!this.#hasPending()) this.#onStateChange({ name: 'saved' });
    } catch (error) {
      if (!this.#hasPending()) this.#pending = saving;
      this.#onStateChange({ name: 'failed', error });
    }
  }

  #hasPending(): boolean {
    return this.#pending !== null;
  }
}

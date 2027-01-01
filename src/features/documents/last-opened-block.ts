let lastOpenedBlockId: string | null = null;

/** Remembers the block being edited, so that closing it returns focus to its row. */
export function lastOpenedBlockSet(id: string | null): void {
  lastOpenedBlockId = id;
}

export function lastOpenedBlockRead(): string | null {
  return lastOpenedBlockId;
}

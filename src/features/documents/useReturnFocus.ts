import { useEffect, useRef, type RefObject } from 'react';
import { lastOpenedBlockRead, lastOpenedBlockSet } from './last-opened-block';

/** Focuses the row of the block or chapter that was just closed. */
export function useReturnFocus(id: string): RefObject<HTMLAnchorElement | null> {
  const linkRef = useRef<HTMLAnchorElement>(null);

  useEffect(() => {
    if (lastOpenedBlockRead() !== id) return;
    lastOpenedBlockSet(null);
    linkRef.current?.focus();
  }, [id]);

  return linkRef;
}

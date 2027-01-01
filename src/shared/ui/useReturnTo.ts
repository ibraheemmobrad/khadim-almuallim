import type { MouseEvent } from 'react';
import { useNavigate } from 'react-router';

function hasPreviousScreen(): boolean {
  // React Router stores each entry's position in the history state.
  const state: unknown = window.history.state;
  return (
    typeof state === 'object' &&
    state !== null &&
    'idx' in state &&
    typeof state.idx === 'number' &&
    state.idx > 0
  );
}

/**
 * Click handler for links to a parent screen. It steps back in history when possible, so the
 * phone's back button never walks through the same screens twice.
 */
export function useReturnTo(): (event: MouseEvent) => void {
  const navigate = useNavigate();
  return (event) => {
    if (!hasPreviousScreen()) return;
    event.preventDefault();
    void navigate(-1);
  };
}

/** Closes the current screen from code, for example after saving. */
export function useCloseScreen(parentPath: string): () => void {
  const navigate = useNavigate();
  return () => {
    if (hasPreviousScreen()) void navigate(-1);
    else void navigate(parentPath, { replace: true });
  };
}

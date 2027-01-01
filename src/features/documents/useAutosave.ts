import { useEffect, useState } from 'react';
import { Autosaver, type AutosaveState } from './autosaver';

/** Connects an Autosaver to a screen. The save function of the first render is used throughout. */
export function useAutosave<T>(save: (value: T) => Promise<void>): {
  autosaver: Autosaver<T>;
  autosaveState: AutosaveState;
} {
  const [autosaveState, setAutosaveState] = useState<AutosaveState>({ name: 'idle' });
  const [autosaver] = useState(() => new Autosaver(save, setAutosaveState));

  useEffect(() => {
    // Leaving a field comes before any button press, such as the one that updates the app. The phone
    // may also close the app at any moment after it leaves the screen.
    const saveNow = () => void autosaver.flush();
    document.addEventListener('focusout', saveNow);
    document.addEventListener('visibilitychange', saveNow);
    window.addEventListener('pagehide', saveNow);
    return () => {
      document.removeEventListener('focusout', saveNow);
      document.removeEventListener('visibilitychange', saveNow);
      window.removeEventListener('pagehide', saveNow);
      saveNow();
    };
  }, [autosaver]);

  return { autosaver, autosaveState };
}

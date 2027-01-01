import { useId, useLayoutEffect, useRef, type ReactNode } from 'react';

interface DialogProps {
  title: string;
  /** Called after Escape or the phone's back button closes the dialog. */
  onClose: () => void;
  children: ReactNode;
}

/**
 * Modal sheet that is open while mounted. The native element traps focus and returns it to the
 * control that opened the sheet.
 */
export function Dialog({ title, onClose, children }: DialogProps) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const contentId = useId();

  // A layout effect, because focus returns only if close() runs before the element is removed.
  useLayoutEffect(() => {
    const dialog = dialogRef.current;
    dialog?.showModal();
    return () => dialog?.close();
  }, []);

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      aria-describedby={contentId}
      className="sheet"
      onClose={(event) => {
        // Strict Mode closes and reopens the dialog, and the late event must not count.
        if (!event.currentTarget.open) onClose();
      }}
    >
      <h2 id={titleId} className="text-2xl font-semibold">
        {title}
      </h2>
      <div id={contentId} className="mt-3">
        {children}
      </div>
    </dialog>
  );
}

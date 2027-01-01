import { useEffect, useRef, type ReactNode } from 'react';

let isLaunchScreen = true;

interface ScreenTitleProps {
  className: string;
  children: ReactNode;
}

/**
 * The screen's main heading. It takes focus when the screen opens, so screen readers announce the
 * new screen as in a native app. The first screen after launch is announced by the system instead.
 */
export function ScreenTitle({ className, children }: ScreenTitleProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    if (isLaunchScreen) isLaunchScreen = false;
    else headingRef.current?.focus({ preventScroll: true });
  }, []);

  return (
    <h1 ref={headingRef} tabIndex={-1} className={`min-w-0 wrap-break-word ${className}`}>
      {children}
    </h1>
  );
}

import { useEffect, useRef, ViewTransition } from 'react';
import { Outlet, ScrollRestoration, useLocation } from 'react-router';
import { UpdatePrompt } from '@/shared/pwa';

export function AppLayout() {
  const { pathname } = useLocation();
  const previousPathname = useRef(pathname);

  // Move screen reader focus to the new screen's title, as a native app would.
  useEffect(() => {
    if (previousPathname.current === pathname) return;
    previousPathname.current = pathname;
    document.querySelector('h1')?.focus({ preventScroll: true });
  }, [pathname]);

  return (
    <>
      <UpdatePrompt />
      <ViewTransition>
        <Outlet />
      </ViewTransition>
      <ScrollRestoration />
    </>
  );
}

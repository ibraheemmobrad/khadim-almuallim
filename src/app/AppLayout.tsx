import { ViewTransition } from 'react';
import { Outlet, ScrollRestoration } from 'react-router';
import { UpdatePrompt } from '@/shared/pwa';
import { Toast } from '@/shared/ui';

export function AppLayout() {
  return (
    <>
      <UpdatePrompt />
      <ViewTransition>
        <Outlet />
      </ViewTransition>
      <Toast />
      <ScrollRestoration />
    </>
  );
}

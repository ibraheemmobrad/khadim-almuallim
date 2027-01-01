import { createHashRouter, Navigate } from 'react-router';
import { HomeScreen } from '@/features/home';
import { AppLayout } from './AppLayout';
import { ErrorScreen } from './ErrorScreen';
import { TabsLayout } from './TabsLayout';

export const router = createHashRouter([
  {
    Component: AppLayout,
    ErrorBoundary: ErrorScreen,
    children: [
      {
        Component: TabsLayout,
        children: [
          { index: true, Component: HomeScreen },
          {
            path: 'settings',
            lazy: async () => ({ Component: (await import('@/features/settings')).SettingsScreen }),
          },
        ],
      },
      {
        path: 'print-trial',
        lazy: async () => ({
          Component: (await import('@/features/print-trial')).PrintTrialScreen,
        }),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

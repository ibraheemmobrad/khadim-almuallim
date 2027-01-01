import { createHashRouter } from 'react-router';
import { HomeScreen } from '@/features/home';
import { AppLayout } from './AppLayout';

export const router = createHashRouter([
  {
    Component: AppLayout,
    children: [
      { index: true, Component: HomeScreen },
      {
        path: 'print-trial',
        lazy: async () => ({
          Component: (await import('@/features/print-trial')).PrintTrialScreen,
        }),
      },
    ],
  },
]);

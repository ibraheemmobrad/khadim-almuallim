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
            path: 'documents',
            lazy: async () => ({
              Component: (await import('@/features/documents')).DocumentsScreen,
            }),
          },
          {
            path: 'settings',
            lazy: async () => ({ Component: (await import('@/features/settings')).SettingsScreen }),
          },
        ],
      },
      {
        path: 'documents/new',
        lazy: async () => ({
          Component: (await import('@/features/documents')).DocumentKindScreen,
        }),
      },
      {
        path: 'documents/new/:kind',
        lazy: async () => ({
          Component: (await import('@/features/documents')).DocumentCreateScreen,
        }),
      },
      {
        path: 'documents/:documentId',
        lazy: async () => ({ Component: (await import('@/features/documents')).DocumentScreen }),
      },
      {
        path: 'documents/:documentId/details',
        lazy: async () => ({
          Component: (await import('@/features/documents')).DocumentDetailsScreen,
        }),
      },
      {
        path: 'documents/:documentId/lesson',
        lazy: async () => ({ Component: (await import('@/features/documents')).LessonScreen }),
      },
      {
        path: 'documents/:documentId/chapters/:sectionId',
        lazy: async () => ({ Component: (await import('@/features/documents')).ChapterScreen }),
      },
      {
        path: 'documents/:documentId/export',
        lazy: async () => ({ Component: (await import('@/features/paper')).ExportScreen }),
      },
      {
        path: 'documents/:documentId/answer-key',
        lazy: async () => ({ Component: (await import('@/features/paper')).AnswerKeyScreen }),
      },
      {
        path: 'documents/:documentId/design',
        lazy: async () => ({ Component: (await import('@/features/paper')).DesignScreen }),
      },
      {
        path: 'documents/:documentId/add',
        lazy: async () => ({ Component: (await import('@/features/documents')).BlockAddScreen }),
      },
      {
        path: 'documents/:documentId/add/image',
        lazy: async () => ({ Component: (await import('@/features/documents')).ImageAddScreen }),
      },
      {
        path: 'documents/:documentId/add/questions',
        lazy: async () => ({ Component: (await import('@/features/documents')).QuickEntryScreen }),
      },
      {
        path: 'documents/:documentId/add/questions/review',
        lazy: async () => ({ Component: (await import('@/features/documents')).QuickReviewScreen }),
      },
      {
        path: 'documents/:documentId/blocks/:blockId',
        lazy: async () => ({ Component: (await import('@/features/documents')).BlockScreen }),
      },
      {
        path: 'profile',
        lazy: async () => ({ Component: (await import('@/features/profile')).ProfileScreen }),
      },
      {
        path: 'backup',
        lazy: async () => ({ Component: (await import('@/features/backup')).BackupScreen }),
      },
      { path: '*', element: <Navigate to="/" replace /> },
    ],
  },
]);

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
        lazy: async () => {
          const { DocumentScreen, documentLoader } = await import('@/features/documents');
          return { Component: DocumentScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/details',
        lazy: async () => {
          const { DocumentDetailsScreen, documentLoader } = await import('@/features/documents');
          return { Component: DocumentDetailsScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/lesson',
        lazy: async () => {
          const { LessonScreen, documentLoader } = await import('@/features/documents');
          return { Component: LessonScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/chapters/:sectionId',
        lazy: async () => {
          const { ChapterScreen, chapterLoader } = await import('@/features/documents');
          return { Component: ChapterScreen, loader: chapterLoader };
        },
      },
      {
        path: 'documents/:documentId/export',
        lazy: async () => {
          const [{ ExportScreen }, { documentLoader }] = await Promise.all([
            import('@/features/paper'),
            import('@/features/documents'),
          ]);
          return { Component: ExportScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/answer-key',
        lazy: async () => {
          const [{ AnswerKeyScreen }, { documentLoader }] = await Promise.all([
            import('@/features/paper'),
            import('@/features/documents'),
          ]);
          return { Component: AnswerKeyScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/design',
        lazy: async () => {
          const [{ DesignScreen }, { documentLoader }] = await Promise.all([
            import('@/features/paper'),
            import('@/features/documents'),
          ]);
          return { Component: DesignScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/add',
        lazy: async () => {
          const { BlockAddScreen, documentLoader } = await import('@/features/documents');
          return { Component: BlockAddScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/add/image',
        lazy: async () => {
          const { ImageAddScreen, documentLoader } = await import('@/features/documents');
          return { Component: ImageAddScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/add/questions',
        lazy: async () => {
          const { QuickEntryScreen, documentLoader } = await import('@/features/documents');
          return { Component: QuickEntryScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/add/questions/review',
        lazy: async () => {
          const { QuickReviewScreen, documentLoader } = await import('@/features/documents');
          return { Component: QuickReviewScreen, loader: documentLoader };
        },
      },
      {
        path: 'documents/:documentId/blocks/:blockId',
        lazy: async () => {
          const { BlockScreen, blockLoader } = await import('@/features/documents');
          return { Component: BlockScreen, loader: blockLoader };
        },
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

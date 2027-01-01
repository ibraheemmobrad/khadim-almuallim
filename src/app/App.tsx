import { RouterProvider } from 'react-router/dom';
import { PwaProvider } from '@/shared/pwa';
import { router } from './router';

export function App() {
  return (
    <PwaProvider>
      <RouterProvider router={router} />
    </PwaProvider>
  );
}

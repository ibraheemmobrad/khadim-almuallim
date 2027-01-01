import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { beforeEach, expect, test, vi } from 'vitest';
import { UpdatePrompt } from '@/shared/pwa';

const serviceWorker = vi.hoisted(() => ({
  needRefresh: false,
  offlineReady: false,
  setOfflineReady: vi.fn(),
  updateServiceWorker: vi.fn(() => Promise.resolve()),
}));

vi.mock('virtual:pwa-register/react', () => ({
  useRegisterSW: () => ({
    needRefresh: [serviceWorker.needRefresh, vi.fn()],
    offlineReady: [serviceWorker.offlineReady, serviceWorker.setOfflineReady],
    updateServiceWorker: serviceWorker.updateServiceWorker,
  }),
}));

beforeEach(() => {
  vi.clearAllMocks();
  serviceWorker.needRefresh = false;
  serviceWorker.offlineReady = false;
});

test('keeps an empty live region when there is nothing to announce', () => {
  render(<UpdatePrompt />);
  expect(screen.getByRole('status')).toBeEmptyDOMElement();
});

test('updates only after the user presses the button', async () => {
  serviceWorker.needRefresh = true;
  render(<UpdatePrompt />);
  expect(screen.getByRole('status')).toHaveTextContent('يتوفر إصدار جديد');
  expect(serviceWorker.updateServiceWorker).not.toHaveBeenCalled();

  await userEvent.click(screen.getByRole('button', { name: 'حدّث الآن' }));
  expect(serviceWorker.updateServiceWorker).toHaveBeenCalledWith(true);
});

test('announces offline readiness and lets the user dismiss it', async () => {
  serviceWorker.offlineReady = true;
  render(<UpdatePrompt />);
  expect(screen.getByRole('status')).toHaveTextContent('جاهز للعمل بلا إنترنت');

  await userEvent.click(screen.getByRole('button', { name: 'حسنًا' }));
  expect(serviceWorker.setOfflineReady).toHaveBeenCalledWith(false);
});

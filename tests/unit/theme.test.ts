import { afterEach, beforeEach, expect, test, vi } from 'vitest';
import { themePreferenceApply, themePreferenceRead, themePreferenceSave } from '@/shared/lib/theme';

function statusBarColors(): (string | null)[] {
  return [...document.querySelectorAll('meta[name="theme-color"]')].map((meta) =>
    meta.getAttribute('content'),
  );
}

beforeEach(() => {
  localStorage.clear();
  document.head.innerHTML = `
    <meta name="theme-color" content="#f4f8f4" media="(prefers-color-scheme: light)">
    <meta name="theme-color" content="#0e1512" media="(prefers-color-scheme: dark)">`;
  themePreferenceApply('system');
});

afterEach(() => {
  vi.restoreAllMocks();
});

test('follows the device until the user chooses', () => {
  expect(themePreferenceRead()).toBe('system');
  expect(document.documentElement).not.toHaveAttribute('data-theme');
});

test('saves a choice and applies it to the page and the status bar', () => {
  themePreferenceSave('dark');
  expect(themePreferenceRead()).toBe('dark');
  expect(document.documentElement).toHaveAttribute('data-theme', 'dark');
  expect(statusBarColors()).toEqual(['#0e1512', '#0e1512']);

  themePreferenceSave('system');
  expect(document.documentElement).not.toHaveAttribute('data-theme');
  expect(statusBarColors()).toEqual(['#f4f8f4', '#0e1512']);
});

test('ignores an unknown stored value', () => {
  localStorage.setItem('khadim-almuallim.theme', 'purple');
  expect(themePreferenceRead()).toBe('system');
});

test('still applies the choice when storage is blocked', () => {
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new DOMException('blocked', 'SecurityError');
  });
  themePreferenceSave('light');
  expect(document.documentElement).toHaveAttribute('data-theme', 'light');
});

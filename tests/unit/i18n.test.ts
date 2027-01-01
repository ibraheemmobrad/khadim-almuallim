import { expect, test } from 'vitest';
import ar from '@/locales/ar.json';
import en from '@/locales/en.json';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';

function messageKeys(locale: Record<string, Record<string, string>>): string[] {
  return Object.entries(locale).flatMap(([group, entries]) =>
    Object.keys(entries).map((name) => `${group}.${name}`),
  );
}

test('returns the Arabic text and fills placeholders', () => {
  expect(t('pwa.update')).toBe('حدّث الآن');
  expect(t('sampleExam.marks', { marks: '٦' })).toBe('٦ درجات');
});

test('keeps a placeholder visible when its value is missing', () => {
  expect(t('sampleExam.marks')).toBe('{marks} درجات');
});

test('both locales define the same keys', () => {
  expect(messageKeys(en)).toEqual(messageKeys(ar));
});

test('formats numbers with Arabic-Indic digits', () => {
  expect(formatNumber(20)).toBe('٢٠');
});

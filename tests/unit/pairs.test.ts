import { expect, test } from 'vitest';
import { pairsParse, pairsText } from '@/features/documents/pairs';

test.each([
  ['book: كتاب', ['book', 'كتاب']],
  ['العلمُ : مبتدأ: مرفوع', ['العلمُ', 'مبتدأ: مرفوع']],
  ['١٩١٤ - ١٩١٨: الحرب الأولى', ['١٩١٤ - ١٩١٨', 'الحرب الأولى']],
  ['1932:3 أحداث: كثيرة', ['1932:3 أحداث', 'كثيرة']],
  ['الساعة ١٠:٣٠: الطابور', ['الساعة ١٠:٣٠', 'الطابور']],
  ['pen = قلم', ['pen', 'قلم']],
  ['well-known - مشهور', ['well-known', 'مشهور']],
  ['وحيدة', ['وحيدة', '']],
  ['ناقصة:', ['ناقصة', '']],
])('splits %s', (text, expected) => {
  const pairs = pairsParse(text);
  expect(pairs).toEqual([expected]);
  expect(pairsParse(pairsText(pairs))).toEqual(pairs);
});

test('reads a pair from every line', () => {
  expect(pairsParse('a: ب\n\n c: د \n')).toEqual([
    ['a', 'ب'],
    ['c', 'د'],
  ]);
});

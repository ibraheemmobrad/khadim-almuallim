import { expect, test } from 'vitest';
import { ayahRangeText, quranRead } from '@/features/quran';
import quranXml from '@/features/quran/quran-uthmani.xml?raw';
import { SURAHS } from '@/features/quran/surahs';

// The text of Tanzil 1.1. It may only change when a newer release replaces the whole file.
const PUBLISHED_SHA256 = 'ce2aece1336adf47bb4ed33189cf9d7dfa775abeed7fb6d10032cb14bfc04702';

test('the text of the Quran is exactly the published one', async () => {
  const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(quranXml));
  const hex = Array.from(new Uint8Array(hash), (byte) => byte.toString(16).padStart(2, '0'));
  expect(hex.join('')).toBe(PUBLISHED_SHA256);
});

test('every surah has all its ayahs', async () => {
  const quran = await quranRead();
  expect(quran.map(({ ayahs }) => ayahs.length)).toEqual(SURAHS.map(({ ayahCount }) => ayahCount));
  expect(quran.flatMap(({ ayahs }) => ayahs)).toHaveLength(6236);
  expect(quran.every(({ ayahs }) => ayahs.every((ayah) => ayah !== ''))).toBe(true);
  // It is an ayah of the first surah, and the ninth has none.
  const withoutBasmala = quran.flatMap(({ basmala }, index) => (basmala ? [] : [index + 1]));
  expect(withoutBasmala).toEqual([1, 9]);
});

test('cites one ayah or a range', () => {
  expect(ayahRangeText({ surahNumber: 2, firstAyah: 255, lastAyah: 255 })).toBe('البقرة: ٢٥٥');
  expect(ayahRangeText({ surahNumber: 112, firstAyah: 1, lastAyah: 4 })).toBe('الإخلاص: ١ - ٤');
});

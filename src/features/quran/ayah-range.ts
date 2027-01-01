import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { surahRead } from './surahs';

export interface AyahRange {
  surahNumber: number;
  firstAyah: number;
  lastAyah: number;
}

/** Names a range as it is cited, such as "البقرة: ٢٥٥" or "البقرة: ٢٥٥ - ٢٥٧". */
export function ayahRangeText(
  { surahNumber, firstAyah, lastAyah }: AyahRange,
  numberText: (value: number) => string = formatNumber,
): string {
  const surah = surahRead(surahNumber).name;
  const first = numberText(firstAyah);
  return firstAyah === lastAyah
    ? t('quran.oneAyah', { surah, first })
    : t('quran.ayahs', { surah, first, last: numberText(lastAyah) });
}

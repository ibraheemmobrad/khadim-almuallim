import { useEffect, useState } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { wholeNumberParse } from '@/shared/lib/typed-number';
import { SelectField, TextField } from '@/shared/ui';
import { ayahRangeText, type AyahRange } from '../ayah-range';
import { quranRead, type QuranText } from '../quran-text';
import { surahRead, SURAHS } from '../surahs';
import { QuranVerses } from './QuranVerses';

interface QuranFieldsProps {
  range: AyahRange;
  onChange: (range: AyahRange) => void;
}

function isBetween(value: number | null, min: number, max: number): value is number {
  return value !== null && value >= min && value <= max;
}

/** Chooses ayahs by their place, and shows them. Invalid numbers are never passed on. */
export function QuranFields({ range, onChange }: QuranFieldsProps) {
  const [typedFirst, setTypedFirst] = useState(formatNumber(range.firstAyah));
  const [typedLast, setTypedLast] = useState(formatNumber(range.lastAyah));
  const { ayahCount } = surahRead(range.surahNumber);
  const firstAyah = wholeNumberParse(typedFirst);
  const lastAyah = wholeNumberParse(typedLast);
  const isFirstValid = isBetween(firstAyah, 1, ayahCount);
  const lowestLast = isFirstValid ? firstAyah : 1;
  const isLastValid = isBetween(lastAyah, lowestLast, ayahCount);

  function rangeError(lowest: number): string {
    return t('quran.ayahInvalid', {
      first: formatNumber(lowest),
      last: formatNumber(ayahCount),
    });
  }

  function handleAyahsChange(nextFirst: string, nextLast: string): void {
    setTypedFirst(nextFirst);
    setTypedLast(nextLast);
    const first = wholeNumberParse(nextFirst);
    const last = wholeNumberParse(nextLast);
    if (isBetween(first, 1, ayahCount) && isBetween(last, first, ayahCount)) {
      onChange({ ...range, firstAyah: first, lastAyah: last });
    }
  }

  return (
    <>
      <SelectField
        label={t('quran.surah')}
        value={range.surahNumber}
        onChange={(event) => {
          setTypedFirst(formatNumber(1));
          setTypedLast(formatNumber(1));
          onChange({ surahNumber: Number(event.target.value), firstAyah: 1, lastAyah: 1 });
        }}
      >
        {SURAHS.map(({ number, name }) => (
          <option key={number} value={number}>
            {t('quran.surahOption', { number: formatNumber(number), name })}
          </option>
        ))}
      </SelectField>
      <p>{t('quran.ayahCount', { count: formatNumber(ayahCount) })}</p>
      <TextField
        label={t('quran.firstAyah')}
        inputMode="numeric"
        autoComplete="off"
        value={typedFirst}
        error={isFirstValid ? undefined : rangeError(1)}
        onChange={(event) => {
          handleAyahsChange(event.target.value, typedLast);
        }}
      />
      <TextField
        label={t('quran.lastAyah')}
        inputMode="numeric"
        autoComplete="off"
        value={typedLast}
        error={isLastValid ? undefined : rangeError(lowestLast)}
        onChange={(event) => {
          handleAyahsChange(typedFirst, event.target.value);
        }}
      />
      {isFirstValid && isLastValid && <QuranPreview range={range} />}
    </>
  );
}

function QuranPreview({ range }: { range: AyahRange }) {
  const [quran, setQuran] = useState<readonly QuranText[] | null>(null);
  const [hasFailed, setHasFailed] = useState(false);

  useEffect(() => {
    quranRead().then(setQuran, () => {
      setHasFailed(true);
    });
  }, []);

  return (
    <section aria-labelledby="quran-preview" className="rounded-3xl bg-background p-4">
      <h2 id="quran-preview" className="font-semibold">
        {ayahRangeText(range)}
      </h2>
      {hasFailed && <p>{t('quran.loadFailed')}</p>}
      {quran && <QuranVerses quran={quran} range={range} numberText={formatNumber} />}
    </section>
  );
}

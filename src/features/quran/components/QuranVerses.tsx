import type { AyahRange } from '../ayah-range';
import type { QuranText } from '../quran-text';
import './quran.css';

interface QuranVersesProps {
  quran: readonly QuranText[];
  range: AyahRange;
  numberText: (value: number) => string;
}

/** The ayahs of a range, each followed by its number in the usual brackets. */
export function QuranVerses({ quran, range, numberText }: QuranVersesProps) {
  const { surahNumber, firstAyah, lastAyah } = range;
  const surah = quran[surahNumber - 1];
  if (!surah) return null;
  return (
    <>
      {firstAyah === 1 && surah.basmala && <p className="quran-basmala">{surah.basmala}</p>}
      <p className="quran-text">
        {surah.ayahs.slice(firstAyah - 1, lastAyah).map((ayah, index) => (
          <span key={index}>
            {ayah}
            {/* The space keeps the number on the line of the last word. */}
            <span className="quran-number">{`\u00A0﴿${numberText(firstAyah + index)}﴾`}</span>{' '}
          </span>
        ))}
      </p>
    </>
  );
}

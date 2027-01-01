/** The text of Tanzil (tanzil.net), exactly as published. Nothing in the app may change it. */
export interface QuranText {
  /** The ayahs of a surah from first to last. */
  ayahs: readonly string[];
  /** The basmala written before the first ayah. Null where it is an ayah itself or absent. */
  basmala: string | null;
}

let loading: Promise<readonly QuranText[]> | null = null;

/** Loads the Quran on first use, because the text is large. It is available offline. */
export function quranRead(): Promise<readonly QuranText[]> {
  loading ??= import('./quran-uthmani.xml?raw').then(
    ({ default: xml }) => quranParse(xml),
    (error: unknown) => {
      // The next attempt starts again.
      loading = null;
      throw error;
    },
  );
  return loading;
}

function quranParse(xml: string): QuranText[] {
  const root = new DOMParser().parseFromString(xml, 'application/xml');
  return [...root.querySelectorAll('sura')].map((surah) => {
    const ayahs = [...surah.querySelectorAll('aya')];
    return {
      ayahs: ayahs.map((ayah) => ayah.getAttribute('text') ?? ''),
      basmala: ayahs[0]?.getAttribute('bismillah') ?? null,
    };
  });
}

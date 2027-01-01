import type { BlockContent } from '@/shared/lib/schema';

export type Verse = Extract<BlockContent, { type: 'poetry' }>['verses'][number];

/** Signs that copied poems put between the halves of a verse, or a wide gap. */
const HALF_SEPARATOR = /\s*(?:\*+|\.{2,}|…+|\/+|=+|#+|\||\t|\s{3,})\s*/u;

/**
 * Reads verses from lines. Each half has its own line, unless a line holds both halves with a sign
 * between them. An empty line ends a verse that has only one half.
 */
export function versesParse(text: string): Verse[] {
  const verses: Verse[] = [];
  let firstHalf: string | null = null;

  function verseEnd(secondHalf: string): void {
    if (firstHalf !== null) verses.push({ firstHalf, secondHalf });
    firstHalf = null;
  }

  for (const line of text.split('\n').map((rawLine) => rawLine.trim())) {
    const halves = line.split(HALF_SEPARATOR).filter((half) => half !== '');
    const [first, ...rest] = halves;
    if (first === undefined) {
      verseEnd('');
    } else if (rest.length > 0) {
      verseEnd('');
      verses.push({ firstHalf: first, secondHalf: rest.join(' ') });
    } else if (firstHalf === null) {
      firstHalf = first;
    } else {
      verseEnd(first);
    }
  }
  verseEnd('');
  return verses;
}

/** The text that versesParse() reads back into the same verses. */
export function versesText(verses: Verse[]): string {
  return verses.map(({ firstHalf, secondHalf }) => `${firstHalf}\n${secondHalf}`).join('\n');
}

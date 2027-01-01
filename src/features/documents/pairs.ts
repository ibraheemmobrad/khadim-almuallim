/** Two texts that belong together, such as a word and its meaning. */
export type TextPair = readonly [first: string, second: string];

// A colon between digits is a time, such as 10:30.
const COLON = /(?<!\p{Nd})\s*:\s*|\s*:\s*(?!\p{Nd})/u;
const OTHER_SEPARATORS = [/\s*=\s*/u, /\s*\t\s*/u, /\s+[-–—]\s+/u];

/** Reads one pair from every line, with a colon between its halves. Empty lines are skipped. */
export function pairsParse(text: string): TextPair[] {
  return text
    .split('\n')
    .map((line) => line.trim())
    .filter((line) => line !== '')
    .map((line) => {
      for (const separator of [COLON, ...OTHER_SEPARATORS]) {
        const match = separator.exec(line);
        if (!match) continue;
        return [line.slice(0, match.index), line.slice(match.index + match[0].length)];
      }
      return [line, ''];
    });
}

/** The text that pairsParse() reads back into the same pairs. */
export function pairsText(pairs: TextPair[]): string {
  return pairs.map(([first, second]) => (second === '' ? first : `${first}: ${second}`)).join('\n');
}

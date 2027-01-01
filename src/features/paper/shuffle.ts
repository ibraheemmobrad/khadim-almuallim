const HASH_START = 2166136261;
const HASH_PRIME = 16777619;

function hashOf(text: string): number {
  let hash = HASH_START;
  for (const character of text) {
    hash = Math.imul(hash ^ (character.codePointAt(0) ?? 0), HASH_PRIME);
  }
  return hash >>> 0;
}

/**
 * The numbers from 0 to count - 1 in a mixed order that depends only on the seed: the student's
 * paper and the answer key must agree, today and after a year. Never returns the original order.
 */
export function shuffledIndexes(seed: string, count: number): number[] {
  const indexes = Array.from({ length: count }, (_, index) => index);
  const shuffled = indexes
    .map((index) => ({ index, rank: hashOf(`${seed}:${String(index)}`) }))
    .sort((first, second) => first.rank - second.rank)
    .map(({ index }) => index);
  const isUnchanged = shuffled.every((index, place) => index === place);
  return isUnchanged ? [...shuffled.slice(1), ...shuffled.slice(0, 1)] : shuffled;
}

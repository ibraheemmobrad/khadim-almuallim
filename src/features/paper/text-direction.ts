/** True when the first letter of the text is Latin, so that it reads from left to right. */
export function isLatinText(text: string): boolean {
  const firstLetter = /\p{L}/u.exec(text)?.[0];
  return firstLetter !== undefined && /\p{Script=Latin}/u.test(firstLetter);
}

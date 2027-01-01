import ar from '@/locales/ar.json';

type Messages = typeof ar;

export type MessageKey = {
  [Group in keyof Messages]: `${Group}.${keyof Messages[Group] & string}`;
}[keyof Messages];

const messages = new Map<string, string>(
  Object.entries(ar).flatMap(([group, entries]) =>
    Object.entries(entries).map(([name, text]): [string, string] => [`${group}.${name}`, text]),
  ),
);

/** Returns the Arabic text for a key, replacing each {placeholder} with its value. */
export function t(key: MessageKey, values: Record<string, string> = {}): string {
  const message = messages.get(key) ?? key;
  return message.replace(/\{(\w+)\}/g, (placeholder, name: string) => values[name] ?? placeholder);
}

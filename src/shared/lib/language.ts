/** Languages that schools teach most. Others stay possible in imported documents. */
export const LANGUAGE_CODES = ['en', 'fr', 'de', 'es', 'tr', 'fa', 'ur'] as const;

const RTL_CODES = ['ar', 'fa', 'ur', 'he', 'ps', 'ckb', 'ug', 'sd'];

export function languageName(languageCode: string): string {
  return new Intl.DisplayNames('ar', { type: 'language' }).of(languageCode) ?? languageCode;
}

export function languageDirection(languageCode: string): 'rtl' | 'ltr' {
  return RTL_CODES.includes(languageCode) ? 'rtl' : 'ltr';
}

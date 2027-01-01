const LOCALE = 'ar-u-ca-gregory-nu-arab';
const BYTES_PER_MEGABYTE = 1_000_000;

const numberFormat = new Intl.NumberFormat(LOCALE);
const dateFormat = new Intl.DateTimeFormat(LOCALE, { dateStyle: 'long' });
const megabyteFormat = new Intl.NumberFormat(LOCALE, {
  style: 'unit',
  unit: 'megabyte',
  unitDisplay: 'long',
  maximumFractionDigits: 1,
});

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

/** Formats an ISO timestamp as a long Gregorian date. */
export function formatDate(isoTimestamp: string): string {
  return dateFormat.format(new Date(isoTimestamp));
}

export function formatMegabytes(bytes: number): string {
  return megabyteFormat.format(bytes / BYTES_PER_MEGABYTE);
}

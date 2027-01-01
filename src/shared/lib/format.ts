const numberFormat = new Intl.NumberFormat('ar-u-nu-arab');

export function formatNumber(value: number): string {
  return numberFormat.format(value);
}

export type ButtonVariant = 'primary' | 'tonal' | 'danger' | 'onDark';

const BASE_CLASSES =
  'pressable inline-flex min-h-14 items-center justify-center gap-3 rounded-full px-7 py-3 text-center text-lg font-semibold';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary',
  tonal: 'bg-tonal text-on-tonal',
  danger: 'bg-danger text-on-danger',
  onDark: 'bg-transparent text-inherit',
};

/** Shared with links that should look like buttons. */
export function buttonClassName(variant: ButtonVariant, extraClasses = ''): string {
  return `${BASE_CLASSES} ${VARIANT_CLASSES[variant]} ${extraClasses}`.trim();
}

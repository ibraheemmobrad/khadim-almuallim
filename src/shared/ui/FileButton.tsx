import type { ComponentPropsWithRef } from 'react';
import { buttonClassName } from './button-class-name';

/** A file input that looks like a button. The native input stays in place for screen readers. */
export function FileButton({
  label,
  className = '',
  ...inputProps
}: ComponentPropsWithRef<'input'> & { label: string }) {
  return (
    <label
      className={buttonClassName(
        'tonal',
        `w-full cursor-pointer has-focus-visible:outline-3 has-focus-visible:outline-offset-3 has-focus-visible:outline-primary-strong ${className}`,
      )}
    >
      {label}
      <input type="file" className="sr-only" {...inputProps} />
    </label>
  );
}

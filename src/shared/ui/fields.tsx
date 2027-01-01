import { useId, type ComponentPropsWithRef, type ReactNode } from 'react';

interface FieldProps {
  label: string;
  hint?: string | undefined;
  error?: string | undefined;
}

interface ControlProps {
  id: string;
  className: string;
  'aria-invalid': boolean;
  'aria-describedby': string | undefined;
}

const CONTROL_CLASSES =
  'mt-2 min-h-14 w-full rounded-2xl border-2 border-muted bg-background px-4 text-lg aria-invalid:border-danger';

/** Connects a control with its label, hint and error for screen readers. */
function Field({
  label,
  hint,
  error,
  children,
}: FieldProps & { children: (controlProps: ControlProps) => ReactNode }) {
  const id = useId();
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  const descriptionIds = [hint && hintId, error && errorId].filter(Boolean).join(' ');

  return (
    <div>
      <label htmlFor={id} className="block font-semibold">
        {label}
      </label>
      {hint && (
        <p id={hintId} className="text-sm text-muted">
          {hint}
        </p>
      )}
      {children({
        id,
        className: CONTROL_CLASSES,
        'aria-invalid': Boolean(error),
        'aria-describedby': descriptionIds || undefined,
      })}
      {error && (
        <p id={errorId} className="mt-1 font-medium text-danger">
          {error}
        </p>
      )}
    </div>
  );
}

export function TextField({
  label,
  hint,
  error,
  ...inputProps
}: FieldProps & ComponentPropsWithRef<'input'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(controlProps) => <input type="text" {...controlProps} {...inputProps} />}
    </Field>
  );
}

export function TextAreaField({
  label,
  hint,
  error,
  rows = 3,
  ...textAreaProps
}: FieldProps & ComponentPropsWithRef<'textarea'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {({ className, ...controlProps }) => (
        <textarea
          rows={rows}
          // The field grows with its text, but never below this height.
          style={{ minBlockSize: `calc(${String(rows)}lh + 1.5rem)` }}
          className={`${className} field-sizing-content py-3`}
          {...controlProps}
          {...textAreaProps}
        />
      )}
    </Field>
  );
}

/** Pass option elements as children. */
export function SelectField({
  label,
  hint,
  error,
  ...selectProps
}: FieldProps & ComponentPropsWithRef<'select'>) {
  return (
    <Field label={label} hint={hint} error={error}>
      {(controlProps) => <select {...controlProps} {...selectProps} />}
    </Field>
  );
}

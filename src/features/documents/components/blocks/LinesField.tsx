import { TextAreaField } from '@/shared/ui';

interface LinesFieldProps {
  label: string;
  hint: string;
  lines: string[];
  onChange: (lines: string[]) => void;
}

/** A list written as text, with one entry on each line. */
export function LinesField({ label, hint, lines, onChange }: LinesFieldProps) {
  return (
    <TextAreaField
      label={label}
      hint={hint}
      rows={6}
      // Uncontrolled, because empty lines are dropped from the list but must stay while typing.
      defaultValue={lines.join('\n')}
      onChange={(event) => {
        const typedLines = event.target.value.split('\n').map((line) => line.trim());
        onChange(typedLines.filter((line) => line !== ''));
      }}
    />
  );
}

import { useState } from 'react';
import { t } from '@/shared/lib/i18n';
import { wholeNumberParse } from '@/shared/lib/typed-number';
import { TextField } from '@/shared/ui';

const MAX_LINE_COUNT = 60;

interface LineCountFieldProps {
  label: string;
  lineCount: number;
  onChange: (lineCount: number) => void;
}

/** Number of lines to leave for the student's answer. Invalid numbers are never passed on. */
export function LineCountField({ label, lineCount, onChange }: LineCountFieldProps) {
  const [isInvalid, setIsInvalid] = useState(false);
  return (
    <TextField
      label={label}
      inputMode="numeric"
      defaultValue={lineCount}
      error={isInvalid ? t('blocks.lineCountInvalid') : undefined}
      autoComplete="off"
      onChange={(event) => {
        const typed = wholeNumberParse(event.target.value);
        const isValid = typed !== null && typed >= 1 && typed <= MAX_LINE_COUNT;
        setIsInvalid(!isValid);
        if (isValid) onChange(typed);
      }}
    />
  );
}

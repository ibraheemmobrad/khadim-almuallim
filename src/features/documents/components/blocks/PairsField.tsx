import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { TextAreaField } from '@/shared/ui';
import { pairsParse, pairsText, type TextPair } from '../../pairs';

interface PairsFieldProps {
  label: string;
  hint: string;
  pairs: TextPair[];
  onChange: (pairs: TextPair[]) => void;
}

/** Pairs written as text, one on each line, with a colon between the halves. */
export function PairsField({ label, hint, pairs, onChange }: PairsFieldProps) {
  const incompleteCount = pairs.filter(([, second]) => second.trim() === '').length;
  return (
    <>
      <TextAreaField
        label={label}
        hint={hint}
        rows={8}
        // Uncontrolled, because the text is split into pairs but must stay as it is typed.
        defaultValue={pairsText(pairs)}
        onChange={(event) => {
          onChange(pairsParse(event.target.value));
        }}
      />
      <p>
        {t(incompleteCount > 0 ? 'subjects.pairCountIncomplete' : 'subjects.pairCount', {
          count: formatNumber(pairs.length),
          incomplete: formatNumber(incompleteCount),
        })}
      </p>
    </>
  );
}

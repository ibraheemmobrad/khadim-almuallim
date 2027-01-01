import { t } from '@/shared/lib/i18n';
import type { ProfileRecord } from '@/shared/lib/schema';
import { TextAreaField } from '@/shared/ui';
import { mathParse } from '../math-parser';
import { MathExpression } from './MathExpression';

interface EquationFieldsProps {
  expression: string;
  numeralSystem: ProfileRecord['numeralSystem'];
  onChange: (expression: string) => void;
}

/** Writes equations in words or signs, and shows how the app understood them. */
export function EquationFields({ expression, numeralSystem, onChange }: EquationFieldsProps) {
  const lines = mathParse(expression);
  return (
    <>
      <TextAreaField
        label={t('math.equations')}
        hint={t('math.hint')}
        rows={4}
        value={expression}
        onChange={(event) => {
          onChange(event.target.value);
        }}
      />
      {lines.length > 0 && (
        <section aria-labelledby="math-preview" className="rounded-3xl bg-background p-4">
          <h2 id="math-preview" className="mb-3 font-semibold">
            {t('math.preview')}
          </h2>
          <MathExpression expression={expression} numeralSystem={numeralSystem} />
          {lines.some(({ isComplete }) => !isComplete) && (
            <p className="mt-3">{t('math.incomplete')}</p>
          )}
        </section>
      )}
      <details className="rounded-3xl bg-background p-4">
        <summary className="min-h-11 content-center font-semibold">{t('math.helpTitle')}</summary>
        <ul className="mt-2 list-disc space-y-2 ps-5">
          <li>{t('math.helpFraction')}</li>
          <li>{t('math.helpWhole')}</li>
          <li>{t('math.helpPower')}</li>
          <li>{t('math.helpRoot')}</li>
          <li>{t('math.helpBrackets')}</li>
        </ul>
      </details>
    </>
  );
}

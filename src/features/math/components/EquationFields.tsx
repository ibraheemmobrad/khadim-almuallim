import { t } from '@/shared/lib/i18n';
import type { ProfileRecord } from '@/shared/lib/schema';
import { SelectField, TextAreaField } from '@/shared/ui';
import { equationCheck, type Equation } from '../equation';
import { EquationView } from './EquationView';

interface EquationFieldsProps {
  equation: Equation;
  numeralSystem: ProfileRecord['numeralSystem'];
  onChange: (equation: Equation) => void;
}

const HELP_KEYS = {
  mathematics: [
    'math.helpFraction',
    'math.helpWhole',
    'math.helpPower',
    'math.helpRoot',
    'math.helpBrackets',
  ],
  chemistry: [
    'chemistry.helpSymbols',
    'chemistry.helpArrow',
    'chemistry.helpCondition',
    'chemistry.helpCharge',
    'chemistry.helpState',
  ],
} as const;

/** Writes equations in words or signs, and shows how the app understood them. */
export function EquationFields({ equation, numeralSystem, onChange }: EquationFieldsProps) {
  const { notation, expression } = equation;
  const isChemistry = notation === 'chemistry';
  const { isWritten, isComplete, unknownSymbols } = equationCheck(equation);
  return (
    <>
      <SelectField
        label={t('math.notation')}
        value={notation}
        onChange={(event) => {
          const isChosenChemistry = event.target.value === 'chemistry';
          onChange({ notation: isChosenChemistry ? 'chemistry' : 'mathematics', expression });
        }}
      >
        <option value="mathematics">{t('math.mathematics')}</option>
        <option value="chemistry">{t('math.chemistry')}</option>
      </SelectField>
      <TextAreaField
        label={t('math.equations')}
        hint={t(isChemistry ? 'chemistry.hint' : 'math.hint')}
        rows={4}
        // Keyboards must not correct symbols, where capital letters matter.
        autoCapitalize="none"
        autoCorrect="off"
        spellCheck={false}
        value={expression}
        onChange={(event) => {
          onChange({ notation, expression: event.target.value });
        }}
      />
      {isWritten && (
        <section aria-labelledby="math-preview" className="rounded-3xl bg-background p-4">
          <h2 id="math-preview" className="mb-3 font-semibold">
            {t('math.preview')}
          </h2>
          <EquationView equation={equation} numeralSystem={numeralSystem} />
          {!isComplete && <p className="mt-3">{t('math.incomplete')}</p>}
          {unknownSymbols.length > 0 && (
            <p className="mt-3">
              {t('chemistry.unknownSymbols', { symbols: unknownSymbols.join('، ') })}
            </p>
          )}
        </section>
      )}
      <details className="rounded-3xl bg-background p-4">
        <summary className="min-h-11 content-center font-semibold">{t('math.helpTitle')}</summary>
        <ul className="mt-2 list-disc space-y-2 ps-5">
          {HELP_KEYS[notation].map((key) => (
            <li key={key}>{t(key)}</li>
          ))}
        </ul>
      </details>
    </>
  );
}

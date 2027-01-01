import { LANGUAGE_CODES, languageName } from '@/shared/lib/language';
import { t } from '@/shared/lib/i18n';
import { SelectField } from '@/shared/ui';

interface LanguageFieldProps {
  languageCode: string;
  onChange: (languageCode: string) => void;
}

/** The language tells screen readers which voice to use. */
export function LanguageField({ languageCode, onChange }: LanguageFieldProps) {
  return (
    <SelectField
      label={t('subjects.language')}
      value={languageCode}
      onChange={(event) => {
        onChange(event.target.value);
      }}
    >
      {[...new Set([...LANGUAGE_CODES, languageCode])].map((code) => (
        <option key={code} value={code}>
          {languageName(code)}
        </option>
      ))}
    </SelectField>
  );
}

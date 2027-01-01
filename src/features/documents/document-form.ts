import { formatNumber } from '@/shared/lib/format';
import { t, type MessageKey } from '@/shared/lib/i18n';
import { DocumentInputSchema, type DocumentInput, type DocumentKind } from '@/shared/lib/schema';
import { wholeNumberParse } from '@/shared/lib/typed-number';

export type DetailName =
  | 'unitTitle'
  | 'lessonDate'
  | 'periodCount'
  | 'examDate'
  | 'durationMinutes'
  | 'instructions'
  | 'subtitle'
  | 'authorName'
  | 'edition';

interface DetailField {
  name: DetailName;
  control: 'text' | 'textArea' | 'date' | 'number';
}

/** Fields that only some kinds have. Names match the details of each kind's schema. */
export const DETAIL_FIELDS: Record<DocumentKind, DetailField[]> = {
  lessonPlan: [
    { name: 'unitTitle', control: 'text' },
    { name: 'lessonDate', control: 'date' },
    { name: 'periodCount', control: 'number' },
  ],
  exam: [
    { name: 'examDate', control: 'date' },
    { name: 'durationMinutes', control: 'number' },
    { name: 'instructions', control: 'textArea' },
  ],
  worksheet: [{ name: 'instructions', control: 'textArea' }],
  book: [
    { name: 'subtitle', control: 'text' },
    { name: 'authorName', control: 'text' },
    { name: 'edition', control: 'text' },
  ],
  summary: [],
  freeform: [],
};

const INVALID_MESSAGE_KEYS: Partial<Record<string, MessageKey>> = {
  title: 'documentForm.titleRequired',
  periodCount: 'documentForm.periodCountInvalid',
  durationMinutes: 'documentForm.durationInvalid',
};

/** Messages by field name, in the order the fields appear. */
export type FormErrors = Map<string, string>;

export type FormResult =
  { isValid: true; input: DocumentInput } | { isValid: false; errors: FormErrors };

function detailValue({ name, control }: DetailField, text: string): unknown {
  if (control === 'number') return wholeNumberParse(text) ?? (name === 'periodCount' ? 1 : null);
  if (control === 'date') return text === '' ? null : text;
  return text;
}

/**
 * Checks the submitted form. Fields that are not in the form keep their values from `base`: the
 * stored document when editing, or the chosen defaults when creating.
 */
export function documentFormParse(formData: FormData, base: DocumentInput): FormResult {
  const values = Object.fromEntries(formData);
  const details = Object.fromEntries(
    DETAIL_FIELDS[base.kind].flatMap((field) => {
      const text = values[field.name];
      return typeof text === 'string' ? [[field.name, detailValue(field, text)]] : [];
    }),
  );
  const parsed = DocumentInputSchema.safeParse({
    ...base,
    ...values,
    details: { ...base.details, ...details },
  });
  if (parsed.success) return { isValid: true, input: parsed.data };

  const errors: FormErrors = new Map();
  for (const issue of parsed.error.issues) {
    const fieldName = String(issue.path.at(-1));
    const invalidMessageKey = INVALID_MESSAGE_KEYS[fieldName];
    if (issue.code === 'too_big' && issue.origin === 'string') {
      const max = formatNumber(Number(issue.maximum));
      errors.set(fieldName, t('documentForm.tooLong', { max }));
    } else if (invalidMessageKey) {
      errors.set(fieldName, t(invalidMessageKey));
    } else {
      // No field can cause this, so it is a programming error and must not pass silently.
      throw parsed.error;
    }
  }
  return { isValid: false, errors };
}

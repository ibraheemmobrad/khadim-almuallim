import { useRef, useState, type SubmitEvent } from 'react';
import { t } from '@/shared/lib/i18n';
import { SUBJECT_KEYS, type DocumentInput } from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import {
  Button,
  SelectField,
  StatusMessage,
  TextAreaField,
  TextField,
  type Status,
} from '@/shared/ui';
import { DETAIL_FIELDS, documentFormParse, type FormErrors } from '../document-form';

interface DocumentFormProps {
  /** Initial values, and the source of everything the form does not show. */
  base: DocumentInput;
  /** Creating asks only for the essentials; the rest can be added later. */
  hasDetailFields: boolean;
  submitLabel: string;
  onSave: (input: DocumentInput) => Promise<void>;
}

export function DocumentForm({ base, hasDetailFields, submitLabel, onSave }: DocumentFormProps) {
  const formRef = useRef<HTMLFormElement>(null);
  const [subjectKey, setSubjectKey] = useState<string>(base.subjectKey ?? 'other');
  const [errors, setErrors] = useState<FormErrors>(new Map());
  const [status, setStatus] = useState<Status | null>(null);
  const detailValues = new Map<string, string | number | null | undefined>(
    Object.entries(base.details ?? {}),
  );

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setStatus(null);
    const result = documentFormParse(new FormData(event.currentTarget), base);
    setErrors(result.isValid ? new Map() : result.errors);
    if (!result.isValid) {
      const [firstInvalidName] = result.errors.keys();
      formRef.current?.querySelector<HTMLElement>(`[name="${String(firstInvalidName)}"]`)?.focus();
      return;
    }
    try {
      await onSave(result.input);
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <form ref={formRef} noValidate onSubmit={(event) => void handleSubmit(event)}>
      <div className="card space-y-6 bg-surface">
        <TextField
          name="title"
          label={t('documentForm.title')}
          hint={t('documentForm.titleHint')}
          defaultValue={base.title}
          error={errors.get('title')}
          required
          autoComplete="off"
        />
        <SelectField
          name="subjectKey"
          label={t('documentForm.subjectKey')}
          value={subjectKey}
          onChange={(event) => {
            setSubjectKey(event.target.value);
          }}
        >
          {SUBJECT_KEYS.map((key) => (
            <option key={key} value={key}>
              {t(`subjects.${key}`)}
            </option>
          ))}
        </SelectField>
        {subjectKey === 'other' && (
          <TextField
            name="customSubject"
            label={t('documentForm.customSubject')}
            defaultValue={base.customSubject}
            error={errors.get('customSubject')}
            autoComplete="off"
          />
        )}
        <TextField
          name="gradeLabel"
          label={t('documentForm.gradeLabel')}
          hint={t('documentForm.gradeHint')}
          defaultValue={base.gradeLabel}
          error={errors.get('gradeLabel')}
          autoComplete="off"
        />
        {hasDetailFields &&
          DETAIL_FIELDS[base.kind].map(({ name, control }) => {
            const fieldProps = {
              name,
              label: t(`documentForm.${name}`),
              defaultValue: String(detailValues.get(name) ?? ''),
              error: errors.get(name),
            };
            if (control === 'textArea') return <TextAreaField key={name} {...fieldProps} />;
            return (
              <TextField
                key={name}
                {...fieldProps}
                type={control === 'date' ? 'date' : 'text'}
                inputMode={control === 'number' ? 'numeric' : undefined}
                autoComplete="off"
              />
            );
          })}
      </div>
      <Button type="submit" className="mt-6 w-full">
        {submitLabel}
      </Button>
      <StatusMessage status={status} />
    </form>
  );
}

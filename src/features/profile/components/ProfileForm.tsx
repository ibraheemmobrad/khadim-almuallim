import { useRef, useState, type SubmitEvent } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import {
  DESIGN_KEYS,
  PROFILE_NAME_MAX_LENGTH,
  ProfileDetailsSchema,
  type ProfileDetails,
  type ProfileRecord,
} from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { Button, SelectField, StatusMessage, TextField, type Status } from '@/shared/ui';
import { profileSave } from '../repository';

const FIELDS = [
  { name: 'teacherName', autoComplete: 'name' },
  { name: 'schoolName', autoComplete: 'organization' },
  { name: 'authorityName', autoComplete: 'off' },
] as const satisfies { name: keyof ProfileDetails; autoComplete: string }[];

export function ProfileForm({ profile }: { profile: ProfileRecord }) {
  const formRef = useRef<HTMLFormElement>(null);
  const [tooLongFields, setTooLongFields] = useState<PropertyKey[]>([]);
  const [status, setStatus] = useState<Status | null>(null);

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>): Promise<void> {
    event.preventDefault();
    setStatus(null);
    const values = Object.fromEntries(new FormData(event.currentTarget));
    const parsed = ProfileDetailsSchema.safeParse(values);
    const invalidFields = parsed.error?.issues.map(({ path }) => path[0] ?? '') ?? [];
    setTooLongFields(invalidFields);
    if (!parsed.success) {
      formRef.current
        ?.querySelector<HTMLInputElement>(`[name="${String(invalidFields[0])}"]`)
        ?.focus();
      return;
    }
    try {
      await profileSave(parsed.data);
      setStatus({ tone: 'success', text: t('profile.saved') });
    } catch (error) {
      setStatus({ tone: 'error', text: t(storageErrorMessageKey(error)) });
    }
  }

  return (
    <form ref={formRef} noValidate onSubmit={(event) => void handleSubmit(event)}>
      <div className="card space-y-6 bg-surface">
        {FIELDS.map(({ name, autoComplete }) => (
          <TextField
            key={name}
            name={name}
            autoComplete={autoComplete}
            label={t(`profile.${name}`)}
            {...(name === 'authorityName' ? { hint: t('profile.authorityHint') } : {})}
            defaultValue={profile[name]}
            error={
              tooLongFields.includes(name)
                ? t('profile.tooLong', { max: formatNumber(PROFILE_NAME_MAX_LENGTH) })
                : undefined
            }
          />
        ))}
      </div>
      <fieldset className="card mt-7 bg-surface">
        <legend className="float-start mb-4 w-full text-xl font-semibold">
          {t('profile.paperDefaults')}
        </legend>
        <div className="clear-both space-y-6">
          <SelectField
            name="defaultDesignKey"
            label={t('profile.defaultDesignKey')}
            defaultValue={profile.defaultDesignKey}
          >
            {DESIGN_KEYS.map((designKey) => (
              <option key={designKey} value={designKey}>
                {t(`designNames.${designKey}`)}
              </option>
            ))}
          </SelectField>
          <SelectField
            name="numeralSystem"
            label={t('profile.numeralSystem')}
            hint={t('profile.numeralHint')}
            defaultValue={profile.numeralSystem}
          >
            <option value="arab">{t('profile.numeralsArab')}</option>
            <option value="latn">{t('profile.numeralsLatn')}</option>
          </SelectField>
          <SelectField
            name="calendarSystem"
            label={t('profile.calendarSystem')}
            defaultValue={profile.calendarSystem}
          >
            <option value="hijriAndGregorian">{t('profile.calendarBoth')}</option>
            <option value="hijri">{t('profile.calendarHijri')}</option>
            <option value="gregorian">{t('profile.calendarGregorian')}</option>
          </SelectField>
        </div>
      </fieldset>
      <Button type="submit" className="mt-6 w-full">
        {t('profile.save')}
      </Button>
      <StatusMessage status={status} />
    </form>
  );
}

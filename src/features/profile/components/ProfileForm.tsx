import { useRef, useState, type SubmitEvent } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import {
  PROFILE_NAME_MAX_LENGTH,
  ProfileDetailsSchema,
  type ProfileDetails,
  type ProfileRecord,
} from '@/shared/lib/schema';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { Button, StatusMessage, TextField, type Status } from '@/shared/ui';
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
      <Button type="submit" className="mt-6 w-full">
        {t('profile.save')}
      </Button>
      <StatusMessage status={status} />
    </form>
  );
}

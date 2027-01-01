import { useLiveQuery } from 'dexie-react-hooks';
import { useState } from 'react';
import { t } from '@/shared/lib/i18n';
import { imagePrepare, ImageUnreadableError } from '@/shared/lib/image';
import { storageErrorMessageKey } from '@/shared/lib/storage';
import { BlobImage, Button, FileButton, StatusMessage, type Status } from '@/shared/ui';
import { profileLogoDelete, profileLogoRead, profileLogoSave } from '../repository';

const LOGO_MAX_SIDE_PX = 600;

/** The logo is saved as soon as it is chosen, apart from the form. */
export function LogoSection() {
  const logo = useLiveQuery(profileLogoRead);
  const [status, setStatus] = useState<Status | null>(null);

  async function runAction(action: () => Promise<void>, doneText: string): Promise<void> {
    setStatus(null);
    try {
      await action();
      setStatus({ tone: 'success', text: doneText });
    } catch (error) {
      const messageKey =
        error instanceof ImageUnreadableError
          ? 'blocks.imageUnreadable'
          : storageErrorMessageKey(error);
      setStatus({ tone: 'error', text: t(messageKey) });
    }
  }

  async function logoReplace(file: File): Promise<void> {
    const image = await imagePrepare(file, LOGO_MAX_SIDE_PX);
    await profileLogoSave({ ...image, altText: t('paper.logoAlt') });
  }

  return (
    <section aria-labelledby="logo-heading" className="card bg-surface">
      <h2 id="logo-heading" className="text-xl font-semibold">
        {t('profile.logoTitle')}
      </h2>
      <p id="logo-intro" className="text-muted">
        {t('profile.logoIntro')}
      </p>
      {logo && (
        <BlobImage
          blob={logo.blob}
          alt={t('profile.logoCurrent')}
          className="mt-4 h-28 w-auto rounded-2xl bg-white object-contain p-2"
        />
      )}
      <FileButton
        label={t('profile.logoChoose')}
        accept="image/*"
        aria-describedby="logo-intro"
        className="mt-5"
        onChange={(event) => {
          const file = event.currentTarget.files?.[0];
          if (file) void runAction(() => logoReplace(file), t('profile.logoSaved'));
        }}
      />
      {logo && (
        <Button
          variant="danger"
          className="mt-3 w-full"
          onClick={() => void runAction(profileLogoDelete, t('profile.logoDeleted'))}
        >
          {t('profile.logoDelete')}
        </Button>
      )}
      <StatusMessage status={status} />
    </section>
  );
}

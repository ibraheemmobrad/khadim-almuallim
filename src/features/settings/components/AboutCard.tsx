import { useEffect, useState, type ReactNode } from 'react';
import { formatMegabytes } from '@/shared/lib/format';
import { t, type MessageKey } from '@/shared/lib/i18n';
import { storageStatusRead, type StorageStatus } from '@/shared/lib/storage';
import { usePwaStatus } from '@/shared/pwa';
import { Button } from '@/shared/ui';

function protectionMessageKey(isPersisted: boolean | null): MessageKey {
  if (isPersisted === null) return 'settings.protectionUnknown';
  return isPersisted ? 'settings.protectionOn' : 'settings.protectionOff';
}

function Detail({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div>
      <dt className="text-sm text-muted">{label}</dt>
      <dd>{children}</dd>
    </div>
  );
}

export function AboutCard() {
  const { hasUpdate, isOfflineReady, updateApply } = usePwaStatus();
  const [storageStatus, setStorageStatus] = useState<StorageStatus | null>(null);

  useEffect(() => {
    void storageStatusRead().then(setStorageStatus);
  }, []);

  return (
    <section aria-labelledby="about-heading" className="card bg-surface">
      <h2 id="about-heading" className="text-xl font-semibold">
        {t('settings.about')}
      </h2>
      <dl className="mt-4 space-y-4">
        <Detail label={t('settings.offlineLabel')}>
          {t(isOfflineReady ? 'settings.offlineReady' : 'settings.offlinePending')}
        </Detail>
        {storageStatus && (
          <>
            <Detail label={t('settings.protectionLabel')}>
              {t(protectionMessageKey(storageStatus.isPersisted))}
            </Detail>
            <Detail label={t('settings.usageLabel')}>
              {storageStatus.usedBytes === null
                ? t('settings.usageUnknown')
                : formatMegabytes(storageStatus.usedBytes)}
            </Detail>
          </>
        )}
        <Detail label={t('quran.sourceLabel')}>
          {t('quran.source')}{' '}
          <a href="https://tanzil.net" className="inline-block min-h-11 content-center underline">
            {t('quran.sourceLink')}
          </a>
        </Detail>
        <Detail label={t('settings.versionLabel')}>{__APP_VERSION__}</Detail>
      </dl>
      {hasUpdate && (
        <Button className="mt-5 w-full" onClick={updateApply}>
          {t('pwa.update')}
        </Button>
      )}
    </section>
  );
}

import { useSyncExternalStore } from 'react';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { Button, InstallIcon } from '@/shared/ui';
import {
  installPromptOpen,
  installStatusRead,
  installStatusSubscribe,
  isIosBrowser,
} from './install-prompt';
import { useStandalone } from './useStandalone';

const IOS_STEPS = ['install.iosStepShare', 'install.iosStepAdd', 'install.iosStepConfirm'] as const;

/** Offers installation where the browser supports it, and nothing once the app is installed. */
export function InstallCard() {
  const status = useSyncExternalStore(installStatusSubscribe, installStatusRead);
  const isRunningInstalled = useStandalone();
  if (isRunningInstalled) return null;

  const hasIosInstructions = isIosBrowser();
  const canOfferInstall = status === 'available' || hasIosInstructions;

  return (
    <>
      {/* Always present, so screen readers notice the message; takes no space while empty. */}
      <div role="status" className="card bg-tonal text-on-tonal empty:absolute empty:p-0">
        {status === 'installed' && <p>{t('install.done')}</p>}
      </div>
      {canOfferInstall && (
        <section aria-labelledby="install-heading" className="card bg-accent text-on-accent">
          <div className="flex items-center gap-4">
            <InstallIcon className="size-8 shrink-0" />
            <h2 id="install-heading" className="text-xl font-semibold">
              {t('install.title')}
            </h2>
          </div>
          <p className="mt-2">{t('install.description')}</p>
          {hasIosInstructions ? (
            <ol className="mt-4 space-y-2">
              {IOS_STEPS.map((stepKey, index) => (
                <li key={stepKey} className="flex gap-2">
                  <span aria-hidden="true">{formatNumber(index + 1)}.</span>
                  {t(stepKey)}
                </li>
              ))}
            </ol>
          ) : (
            <Button className="mt-5 w-full" onClick={() => void installPromptOpen()}>
              {t('install.button')}
            </Button>
          )}
        </section>
      )}
    </>
  );
}

import { Link } from 'react-router';
import { formatNumber } from '@/shared/lib/format';
import { t } from '@/shared/lib/i18n';
import { buttonClassName } from '@/shared/ui';

const TRIAL_STEPS = ['home.stepInstall', 'home.stepOffline', 'home.stepPrint'] as const;

export function HomeScreen() {
  return (
    <main className="screen">
      <title>{t('app.name')}</title>
      <header className="flex flex-col items-center gap-4 pt-8 text-center">
        <img
          src={`${import.meta.env.BASE_URL}favicon.svg`}
          alt=""
          width={104}
          height={104}
          className="size-26"
        />
        <h1 tabIndex={-1} className="text-4xl font-bold text-primary-strong">
          {t('app.name')}
        </h1>
        <p className="max-w-xs text-lg text-balance text-muted">{t('app.tagline')}</p>
      </header>

      <section aria-labelledby="trial-heading" className="rounded-4xl bg-surface p-6">
        <h2 id="trial-heading" className="text-2xl font-semibold">
          {t('home.trialTitle')}
        </h2>
        <p className="mt-2 text-muted">{t('home.trialIntro')}</p>
        <ol className="mt-6 space-y-5">
          {TRIAL_STEPS.map((stepKey, index) => (
            <li key={stepKey} className="flex items-start gap-4">
              <span
                aria-hidden="true"
                className="grid size-11 shrink-0 place-items-center rounded-2xl bg-accent text-xl font-bold text-on-accent"
              >
                {formatNumber(index + 1)}
              </span>
              <span className="pt-2">{t(stepKey)}</span>
            </li>
          ))}
        </ol>
      </section>

      <Link to="/print-trial" className={buttonClassName('primary', 'w-full')}>
        {t('home.openTrial')}
      </Link>

      <footer className="text-center text-sm text-muted">
        {t('app.version', { version: __APP_VERSION__ })}
      </footer>
    </main>
  );
}

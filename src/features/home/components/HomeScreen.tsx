import { Link } from 'react-router';
import { t } from '@/shared/lib/i18n';
import { InstallCard } from '@/shared/pwa';
import { buttonClassName } from '@/shared/ui';

export function HomeScreen() {
  return (
    <main className="screen screen-with-tabs">
      <title>{t('app.name')}</title>
      <header className="flex flex-col items-center gap-4 pt-6 text-center">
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

      <InstallCard />

      <section aria-labelledby="welcome-heading" className="card bg-surface">
        <h2 id="welcome-heading" className="text-2xl font-semibold">
          {t('home.createTitle')}
        </h2>
        <p className="mt-2 text-muted">{t('home.createIntro')}</p>
        <Link to="/print-trial" className={buttonClassName('primary', 'mt-6 w-full')}>
          {t('home.openTrial')}
        </Link>
      </section>
    </main>
  );
}

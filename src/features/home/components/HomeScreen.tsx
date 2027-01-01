import { lazy, Suspense } from 'react';
import { Link } from 'react-router';
import { KindGrid } from '@/shared/catalog';
import { t } from '@/shared/lib/i18n';
import { InstallCard } from '@/shared/pwa';
import { buttonClassName, ScreenTitle } from '@/shared/ui';

// Loaded after the first paint, because it brings the database code with it.
const RecentDocuments = lazy(async () => ({
  default: (await import('@/features/documents')).RecentDocuments,
}));

export function HomeScreen() {
  return (
    <main className="screen screen-with-tabs">
      <title>{t('app.name')}</title>
      <header className="flex items-center gap-4">
        <img
          src={`${import.meta.env.BASE_URL}favicon.svg`}
          alt=""
          width={64}
          height={64}
          className="size-16 shrink-0"
        />
        <div>
          <ScreenTitle className="text-3xl font-bold text-primary-strong">
            {t('app.name')}
          </ScreenTitle>
          <p className="text-muted">{t('app.tagline')}</p>
        </div>
      </header>

      <InstallCard />

      <section aria-labelledby="create-heading">
        <h2 id="create-heading" className="mb-4 text-xl font-semibold">
          {t('documents.chooseKind')}
        </h2>
        <KindGrid />
      </section>

      <Suspense fallback={null}>
        <RecentDocuments />
      </Suspense>

      <Link to="/print-trial" className={buttonClassName('tonal', 'w-full')}>
        {t('home.openTrial')}
      </Link>
    </main>
  );
}

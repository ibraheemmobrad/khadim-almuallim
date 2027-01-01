import { useEffect, useRef } from 'react';
import { t } from '@/shared/lib/i18n';
import { Button } from '@/shared/ui';

export function ErrorScreen() {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    headingRef.current?.focus();
  }, []);

  return (
    <main className="screen justify-center text-center">
      <title>{t('error.title')}</title>
      <h1 ref={headingRef} tabIndex={-1} className="text-3xl font-bold">
        {t('error.title')}
      </h1>
      <p>{t('error.description')}</p>
      <Button
        onClick={() => {
          window.location.reload();
        }}
      >
        {t('error.reload')}
      </Button>
    </main>
  );
}

import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { t } from '@/shared/lib/i18n';
import { BackIcon } from './icons';
import { ScreenTitle } from './ScreenTitle';
import { useReturnTo } from './useReturnTo';

interface ScreenProps {
  title: string;
  /** Browser title, when it must differ from the visible one. */
  documentTitle?: string;
  /** Parent screen. Set it on screens that open above the tabs. */
  backTo?: string;
  /** Control at the end of the title bar. */
  action?: ReactNode;
  className?: string;
  children: ReactNode;
}

export function Screen({
  title,
  documentTitle = title,
  backTo,
  action,
  className = '',
  children,
}: ScreenProps) {
  const returnTo = useReturnTo();

  return (
    <main className={`screen ${backTo ? '' : 'screen-with-tabs'} ${className}`}>
      <title>{documentTitle}</title>
      <header className="flex min-h-12 items-center gap-2 print:hidden">
        {backTo && (
          <Link
            to={backTo}
            replace
            onClick={returnTo}
            aria-label={t('nav.back')}
            className="pressable grid size-12 shrink-0 place-items-center rounded-full bg-surface text-primary-strong"
          >
            <BackIcon />
          </Link>
        )}
        <ScreenTitle className={backTo ? 'text-2xl font-bold' : 'text-3xl font-bold'}>
          {title}
        </ScreenTitle>
        {action && <div className="ms-auto">{action}</div>}
      </header>
      {children}
    </main>
  );
}

import { NavLink, useLocation } from 'react-router';
import { t } from '@/shared/lib/i18n';
import { DocumentsIcon, HomeIcon, SettingsIcon, useReturnTo } from '@/shared/ui';

/** Like native Android tabs, the phone's back button always leads to home before leaving. */
export function TabBar() {
  const { pathname } = useLocation();
  const returnTo = useReturnTo();
  const isHome = pathname === '/';

  return (
    <nav aria-label={t('nav.label')} className="tab-bar print:hidden">
      <NavLink to="/" end replace onClick={isHome ? undefined : returnTo} className="tab pressable">
        <span className="tab-icon">
          <HomeIcon />
        </span>
        {t('nav.home')}
      </NavLink>
      <NavLink to="/documents" replace={!isHome} className="tab pressable">
        <span className="tab-icon">
          <DocumentsIcon />
        </span>
        {t('nav.documents')}
      </NavLink>
      <NavLink to="/settings" replace={!isHome} className="tab pressable">
        <span className="tab-icon">
          <SettingsIcon />
        </span>
        {t('nav.settings')}
      </NavLink>
    </nav>
  );
}

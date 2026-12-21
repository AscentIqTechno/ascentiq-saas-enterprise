import { Link } from 'react-router-dom';
import { Users } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import HRMSSwitcher from '../pages/apps/hrms/components/HRMSSwitcher.jsx';

export default function HRMSAuthLayout({ children, title = 'AscentIQ HRMS' }) {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen bg-background-alt flex flex-col">
      <header className="border-b border-theme-border bg-background">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <Link to="/apps/hrms" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center shadow-sm">
              <Users className="w-4 h-4 text-white" />
            </div>
            <div>
              <div className="font-bold text-theme-text text-sm leading-tight">AscentIQ HRMS</div>
              <div className="text-[10px] text-theme-muted leading-tight uppercase tracking-wider">
                {t('auth.hrManagement', 'HR Management')}
              </div>
            </div>
          </Link>
          <nav className="flex items-center gap-2">
            <HRMSSwitcher />
            <Link
              to="/apps/hrms/login"
              className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text transition"
            >
              {t('auth.login', 'Login')}
            </Link>
            <Link
              to="/apps/hrms/register"
              className="px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition"
            >
              {t('auth.startFreeTrial', 'Start Free Trial')}
            </Link>
          </nav>
        </div>
      </header>

      <main className="flex-1">
        {children}
      </main>

      <footer className="border-t border-theme-border bg-background">
        <div className="max-w-6xl mx-auto px-6 py-6 text-xs text-theme-muted flex items-center justify-between flex-wrap gap-4">
          <div>© 2026 AscentIQ HRMS. {t('auth.allRightsReserved', 'All rights reserved.')}</div>
          <div className="flex gap-4">
            <Link to="/apps/hrms" className="hover:text-theme-text transition">{t('auth.home', 'Home')}</Link>
            <Link to="/apps/hrms/login" className="hover:text-theme-text transition">{t('auth.login', 'Login')}</Link>
            <Link to="/apps/hrms/register" className="hover:text-theme-text transition">{t('auth.signUp', 'Sign up')}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

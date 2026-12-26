import { Outlet, useNavigate, useParams } from 'react-router-dom';
import NotificationBell from "../../../components/shared/NotificationBell.jsx";
import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "./i18n";
import { LogOut, Menu, ChevronDown, User } from 'lucide-react';
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';
import HRMSSwitcher from './components/HRMSSwitcher.jsx';
import HRMSSidebar from './components/HRMSSidebar.jsx';

export default function HRMSAdminLayout() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const { user, tenant, logout } = useHrmsAuth();
  const navigate = useNavigate();
  const { tenantSlug, appSlug } = useParams();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    const slug = tenantSlug || tenant?.slug || (window.location.pathname.match(/^\/apps\/([^/]+)\/([^/]+)/) || [])[1];
    const app = appSlug || (window.location.pathname.match(/^\/apps\/([^/]+)\/([^/]+)/) || [])[2] || 'ascentiq-hrms';
    navigate(`/apps/${slug}/${app}/login`, { replace: true });
  };

  const initials = (user?.name || '')
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'HR';

  return (
    <div className="h-screen overflow-hidden bg-background-alt flex">
      <HRMSSidebar
        user={user}
        tenant={tenant}
        open={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-background border-b border-theme-border px-4 flex items-center justify-between flex-shrink-0">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden p-2 rounded-lg hover:bg-background-alt"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex-1" />

          <div className="flex items-center gap-3">
            <NotificationBell appSlug="ascentiq-hrms" />
            <HRMSSwitcher />
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((s) => !s)}
                className="flex items-center gap-2 px-2 py-1.5 rounded-lg hover:bg-background-alt transition"
              >
                <div className="w-8 h-8 rounded-full bg-emerald-500/10 text-emerald-600 flex items-center justify-center text-xs font-bold">
                  {initials}
                </div>
                <div className="hidden sm:block text-left">
                  <div className="text-xs font-semibold text-theme-text leading-tight">{user?.name || 'User'}</div>
                  <div className="text-[10px] text-theme-muted leading-tight">{user?.role || ''}</div>
                </div>
                <ChevronDown className="w-4 h-4 text-theme-muted" />
              </button>

              {userMenuOpen && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 mt-2 w-48 bg-background border border-theme-border rounded-xl shadow-lg z-50 overflow-hidden">
                    <button
                      onClick={() => { setUserMenuOpen(false); navigate(`/apps/${tenantSlug || tenant?.slug}/ascentiq-hrms/dashboard/profile`); }}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-theme-text hover:bg-background-alt transition"
                    >
                      <User className="w-4 h-4" />
                      {t('nav.profile', 'Profile')}
                    </button>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-4 py-2.5 text-sm text-red-600 hover:bg-red-50 transition border-t border-theme-border"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('nav.logout')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 overflow-y-auto">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

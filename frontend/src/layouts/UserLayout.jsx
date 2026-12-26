import { useState, useEffect } from "react";
import api from '../api/client.js';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutGrid, Package, Send, CreditCard, Users, Settings,
  Bell, LogOut, ChevronDown, Menu, X,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { usePlatform } from '../hooks/usePlatform.js';
import { useTenant } from '../hooks/useTenant.js';
import TrialBanner from '../components/shared/TrialBanner.jsx';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';

const NAV_ITEMS = [
  { to: '/dashboard', labelKey: 'user.overview', icon: LayoutGrid, end: true },
  { to: '/dashboard/apps', labelKey: 'user.myApps', icon: Package },
  { to: '/dashboard/publish', labelKey: 'user.publish', icon: Send },
  { to: '/dashboard/billing', labelKey: 'user.billing', icon: CreditCard },
  { to: '/dashboard/team', labelKey: 'user.team', icon: Users },
  { to: '/dashboard/settings', labelKey: 'user.settings', icon: Settings },
];

export default function UserLayout() {
  const [notifications, setNotifications] = useState([]);
  const [notifOpen, setNotifOpen] = useState(false);
  const loadNotifications = async () => { try { const res = await api.get("/notifications"); const d = res?.data?.data || res?.data; const items = Array.isArray(d?.items) ? d.items : (Array.isArray(d) ? d : []); setNotifications(items); } catch(e){} };
  useEffect(() => {
    loadNotifications();
    const timer = setInterval(loadNotifications, 30000);
    return () => clearInterval(timer);
  }, []);
  const markRead = async (id) => { try { await api.post("/notifications/" + id + "/read"); setNotifications((prev) => prev.filter((n) => n._id !== id)); } catch(e){} };

  const { t } = useTranslation();
  const { user, logout } = useAuth();
  const { name: platformName, logo: platformLogo, logoEmoji: platformEmoji } = usePlatform();
  const { tenant: currentTenant } = useTenant();
  const navigate = useNavigate();
  const location = useLocation();

  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const initials = (user?.name || '')
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || '?';

  const handleLogout = async () => {
    await logout?.();
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  const currentPath = location.pathname;
  const currentNav = NAV_ITEMS.find((item) =>
    item.end ? currentPath === item.to : currentPath.startsWith(item.to)
  );

  return (
    <div className="min-h-screen bg-background-alt flex items-start">
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      <aside
        style={{ backgroundColor: 'var(--color-background)' }}
        className={`
          fixed lg:sticky lg:top-0 inset-y-0 left-0 z-40
          w-64 h-screen border-r border-theme-border flex flex-col
          transform transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b border-theme-border flex-shrink-0">
          <Link to="/dashboard" className="flex items-center gap-2.5" onClick={closeSidebar}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm overflow-hidden theme-primary">
              {platformLogo ? (
                <img src={platformLogo} alt={platformName} className="w-full h-full object-contain p-0.5" />
              ) : platformEmoji ? (
                <span className="text-base">{platformEmoji}</span>
              ) : (
                <span className="text-white font-bold text-sm">{(platformName || 'A').charAt(0).toUpperCase()}</span>
              )}
            </div>
            <span className="font-bold tracking-tight" style={{ color: "var(--color-text)" }}>{platformName}</span>
          </Link>
          <button
            onClick={closeSidebar}
            className="lg:hidden text-theme-muted hover:text-theme-text p-1"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-3 pt-4 pb-3">
          <div className="text-[10px] font-bold text-theme-muted uppercase tracking-wider px-2 mb-2">
            {t('user.workspace')}
          </div>
          <div className="flex items-center gap-3 px-3 py-2.5 rounded-lg theme-bg-alt border theme-border">
            <div className="w-8 h-8 rounded-lg bg-background-alt flex items-center justify-center flex-shrink-0">
              <span className="text-primary text-sm font-bold">
                {(currentTenant?.name || 'W').charAt(0).toUpperCase()}
              </span>
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-sm font-semibold text-theme-text truncate">
                {currentTenant?.name || t('user.myWorkspace')}
              </div>
              <div className="text-[10px] text-theme-muted truncate">
                {currentTenant?.slug || 'workspace'}
              </div>
            </div>
          </div>
        </div>

        <nav className="flex-1 px-3 py-2 space-y-0.5 overflow-y-auto min-h-0">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={closeSidebar}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'theme-primary text-white shadow-sm'
                      : 'text-theme-text hover:bg-background-alt'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-theme-border p-3 flex-shrink-0 bg-background">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-xs font-bold">{initials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-theme-text truncate">
                {user?.name || 'User'}
              </div>
              <div className="text-[10px] text-theme-muted truncate">
                {user?.email || ''}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-theme-muted hover:text-red-600 p-1.5 rounded-md hover:bg-red-50 transition"
              title={t('user.signOut')}
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      <div className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-background border-b border-theme-border px-4 lg:px-8 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-theme-muted hover:text-theme-text p-1.5 rounded-lg hover:bg-background-alt"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div>
              <h1 className="text-base font-semibold text-theme-text leading-tight">
                {currentNav ? t(currentNav.labelKey) : t('user.dashboard')}
              </h1>
              <p className="text-[11px] text-theme-muted hidden sm:block">
                {t('user.welcomeBack', { name: (user?.name || '').split(' ')[0] || 'there' })}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <Link
              to="/#pricing"
              className="hidden sm:inline-flex text-xs font-semibold text-theme-muted hover:text-theme-text px-3 py-2 rounded-lg hover:bg-background-alt transition"
            >
              {t('user.help')}
            </Link>
            <div className="relative">
  <button onClick={() => setNotifOpen((v) => !v)} aria-label={t("user.notifications")} className="relative p-2 text-theme-muted hover:text-theme-text rounded-lg hover:bg-background-alt">
    <Bell className="w-[18px] h-[18px]" />
    {notifications.length > 0 && (<span className="absolute top-1 right-1 min-w-[16px] h-4 px-1 rounded-full bg-red-500 text-white text-[10px] font-bold flex items-center justify-center">{notifications.length}</span>)}
  </button>
  {notifOpen && (<div className="absolute right-0 mt-2 w-80 max-h-96 overflow-y-auto bg-background border border-theme-border rounded-xl shadow-xl z-50">
    <div className="px-4 py-2.5 border-b border-theme-border text-xs font-semibold text-theme-text">Notifications</div>
    {notifications.length === 0 ? (<div className="p-4 text-xs text-theme-muted text-center">No notifications</div>) : (<ul className="divide-y divide-theme-border">{notifications.map((n) => (<li key={n._id} onClick={() => markRead(n._id)} className="px-4 py-3 hover:bg-background-alt cursor-pointer"><div className="text-sm font-semibold text-theme-text">{n.title}</div>{n.body && (<div className="text-xs text-theme-muted mt-0.5 whitespace-pre-wrap">{n.body}</div>)}<div className="text-[10px] text-theme-muted mt-1">{n.createdAt ? new Date(n.createdAt).toLocaleString() : ""}</div></li>))}</ul>)}
  </div>)}
</div>
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((s) => !s)}
                className="flex items-center gap-2 p-1 pl-1 pr-2 rounded-lg hover:bg-background-alt transition"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center overflow-hidden">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-[10px] font-bold">{initials}</span>
                  )}
                </div>
                <ChevronDown className="w-3.5 h-3.5 text-theme-muted" />
              </button>
              {userMenuOpen && (
                <>
                  <div
                    className="fixed inset-0 z-10"
                    onClick={() => setUserMenuOpen(false)}
                  />
                  <div className="absolute right-0 top-full mt-2 w-56 bg-background rounded-xl shadow-lg border border-theme-border py-1.5 z-20">
                    <div className="px-3 py-2 border-b border-theme-border">
                      <div className="text-sm font-semibold text-theme-text truncate">
                        {user?.name}
                      </div>
                      <div className="text-xs text-theme-muted truncate">{user?.email}</div>
                    </div>
                    <Link
                      to="/dashboard/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-theme-text hover:bg-background-alt"
                    >
                      <Settings className="w-4 h-4" />
                      {t('user.settings')}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('user.signOut')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <TrialBanner />

        <main className="flex-1 px-4 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

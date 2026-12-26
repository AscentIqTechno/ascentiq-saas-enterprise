import { useState, useEffect } from 'react';
import { Outlet, NavLink, Link, useNavigate, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, Package, FolderTree, Building2, Users,
  Settings, LogOut, Menu, X, ChevronDown, User, Bell, Shield, FileText,
} from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { logout } from '../app/slices/authSlice.js';
import { usePublicConfig } from '../hooks/usePublicConfig.js';
import LanguageSwitcher from '../components/LanguageSwitcher.jsx';

const NAV_ITEMS = [
  { to: '/admin', labelKey: 'admin.menu.dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', labelKey: 'admin.menu.products', icon: Package },
  { to: '/admin/categories', labelKey: 'admin.menu.categories', icon: FolderTree },
  { to: '/admin/tenants', labelKey: 'admin.menu.tenants', icon: Building2 },
  { to: '/admin/users', labelKey: 'admin.menu.users', icon: Users },
  {
    key: 'settings',
    labelKey: 'admin.menu.settings',
    icon: Settings,
    children: [
      { to: '/admin/settings/platform-settings', labelKey: 'admin.menu.platformSettings' },
      { to: '/admin/settings/content', labelKey: 'admin.menu.content' },
      { to: '/admin/settings/storage', labelKey: 'admin.menu.storage' },
      { to: '/admin/settings/payments', labelKey: 'admin.menu.payments' },
      { to: '/admin/settings/notifications', labelKey: 'admin.menu.notifications' },
    ],
  },
];

export default function AdminLayout() {
  const { t } = useTranslation();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);
  const [openGroups, setOpenGroups] = useState({});
  const { user } = useSelector((s) => s.auth);
  const { platform } = usePublicConfig();
  const navigate = useNavigate();
  const location = useLocation();
  const dispatch = useDispatch();

  const platformName = platform?.name || 'AscentIQ';
  const platformLogo = platform?.logo;
  const platformEmoji = platform?.logoEmoji;

  const initials = (user?.name || 'A')
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase();

  const handleLogout = async () => {
    await dispatch(logout());
    navigate('/login');
  };

  const closeSidebar = () => setSidebarOpen(false);

  useEffect(() => {
    if (location.pathname.startsWith('/admin/settings')) {
      setOpenGroups((g) => (g.settings ? g : { ...g, settings: true }));
    }
  }, [location.pathname]);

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
        className={`
          fixed lg:sticky lg:top-0 inset-y-0 left-0 z-40
          w-64 h-screen flex flex-col
          transform transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ backgroundColor: 'var(--color-background)' }}
      >
        <div className="h-16 px-5 flex items-center justify-between border-b theme-border flex-shrink-0">
          <Link to="/admin" className="flex items-center gap-2.5" onClick={closeSidebar}>
            <div className="w-8 h-8 rounded-lg flex items-center justify-center shadow-sm overflow-hidden theme-primary">
              {platformLogo ? (
                <img src={platformLogo} alt={platformName} className="w-full h-full object-contain p-0.5" />
              ) : platformEmoji ? (
                <span className="text-base">{platformEmoji}</span>
              ) : (
                <span className="text-white font-bold text-sm">{(platformName || 'A').charAt(0).toUpperCase()}</span>
              )}
            </div>
            <div>
              <div className="font-bold text-sm leading-tight text-theme-text">{platformName}</div>
              <div className="text-[10px] leading-tight uppercase tracking-wider text-theme-muted">
                {t('admin.adminConsole')}
              </div>
            </div>
          </Link>
          <button
            onClick={closeSidebar}
            className="lg:hidden text-theme-muted hover:text-white p-1"
            aria-label="Close menu"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto min-h-0">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon;
            if (item.children) {
              const open = !!openGroups[item.key];
              const isGroupActive = item.children.some((c) => currentPath.startsWith(c.to));
              return (
                <div key={item.key}>
                  <button
                    onClick={() => setOpenGroups((g) => ({ ...g, [item.key]: !g[item.key] }))}
                    className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${isGroupActive ? 'text-theme-text' : 'hover:bg-background-alt'}`}
                  >
                    <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                    <span className="flex-1 text-left">{t(item.labelKey)}</span>
                    <ChevronDown className={`w-4 h-4 transition-transform ${open ? 'rotate-180' : ''}`} />
                  </button>
                  {open && (
                    <div className="mt-0.5 ml-4 pl-3 border-l theme-border space-y-0.5">
                      {item.children.map((child) => (
                        <NavLink
                          key={child.to}
                          to={child.to}
                          onClick={closeSidebar}
                          className={({ isActive }) =>
                            `flex items-center gap-2 px-3 py-2 rounded-lg text-[13px] font-medium transition ${
                              isActive ? 'theme-primary text-white shadow-sm' : 'hover:bg-background-alt'
                            }`
                          }
                        >
                          <span>{t(child.labelKey)}</span>
                        </NavLink>
                      ))}
                    </div>
                  )}
                </div>
              );
            }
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
                      : 'hover:bg-background-alt'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                <span>{t(item.labelKey)}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t theme-border p-3 flex-shrink-0">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full bg-gradient-to-br from-primary to-primary-hover flex items-center justify-center flex-shrink-0 overflow-hidden ring-2 ring-white/10">
              {user?.avatar ? (
                <img src={user.avatar} alt="avatar" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-xs font-bold">{initials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold truncate" style={{ color: "var(--color-text)" }}>
                {user?.name || t('admin.admin')}
              </div>
              <div className="text-[10px] truncate inline-flex items-center gap-1" style={{ color: "var(--color-text-muted)" }}>
                <Shield className="w-3 h-3" />
                {t('admin.master')}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-theme-muted hover:text-red-400 p-1.5 rounded-md hover:bg-background-alt transition"
              title={t('admin.signOut')}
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
                {currentNav ? t(currentNav.labelKey) : t('admin.admin')}
              </h1>
              <p className="text-[11px] text-theme-muted hidden sm:block">
                {t('admin.version')}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <LanguageSwitcher />
            <Link
              to="/"
              className="hidden sm:inline-flex text-xs font-semibold text-theme-muted hover:text-theme-text px-3 py-2 rounded-lg hover:bg-background-alt transition"
            >
              {t('admin.viewSite')}
            </Link>
            
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((s) => !s)}
                className="flex items-center gap-2 p-1 pl-1 pr-2 rounded-lg hover:bg-background-alt transition"
              >
                <div className="w-7 h-7 rounded-full bg-gradient-to-br from-gray-800 to-gray-900 flex items-center justify-center overflow-hidden">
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
                  <div className="fixed inset-0 z-10" onClick={() => setUserMenuOpen(false)} />
                  <div className="absolute right-0 top-full mt-2 w-56 bg-background rounded-xl shadow-lg border border-theme-border py-1.5 z-20">
                    <div className="px-3 py-2 border-b border-theme-border">
                      <div className="text-sm font-semibold text-theme-text truncate">
                        {user?.name}
                      </div>
                      <div className="text-xs text-theme-muted truncate">{user?.email}</div>
                    </div>
                    <Link
                      to="/admin/profile"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-theme-text hover:bg-background-alt"
                    >
                      <User className="w-4 h-4" />
                      {t('admin.myProfile')}
                    </Link>
                    <Link
                      to="/admin/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-theme-text hover:bg-background-alt"
                    >
                      <Settings className="w-4 h-4" />
                      {t('admin.platformSettings')}
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      {t('admin.signOut')}
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        <main className="flex-1 px-4 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

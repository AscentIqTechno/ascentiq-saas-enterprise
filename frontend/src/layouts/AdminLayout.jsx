import { useState } from 'react';
import { Link, NavLink, Outlet, useNavigate, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Package, FolderTree, Building2, Users,
  FileText, Settings, Bell, LogOut, ChevronDown, Menu, X, Shield, User,
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth.js';
import { usePlatform } from '../hooks/usePlatform.js';

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/products', label: 'Products', icon: Package },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/tenants', label: 'Tenants', icon: Building2 },
  { to: '/admin/users', label: 'Users', icon: Users },
  { to: '/admin/content', label: 'Content (CMS)', icon: FileText },
  { to: '/admin/settings', label: 'Platform Settings', icon: Settings },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const { name: platformName, logo: platformLogo, logoEmoji: platformEmoji } = usePlatform();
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
    .toUpperCase() || 'A';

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
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={closeSidebar}
        />
      )}

      {/* Sidebar — dark theme */}
      <aside
        className={`
          fixed lg:sticky lg:top-0 inset-y-0 left-0 z-40
          w-64 h-screen flex flex-col
          transform transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
        style={{ backgroundColor: 'var(--color-background)' }}
      >
        {/* Brand */}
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
              <div className="text-[10px] leading-tight uppercase tracking-wider text-theme-muted">Admin Console</div>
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

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto min-h-0">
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
                      : 'hover:bg-background-alt'
                  }`
                }
              >
                <Icon className="w-[18px] h-[18px] flex-shrink-0" />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        {/* User card */}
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
                {user?.name || 'Admin'}
              </div>
              <div className="text-[10px] truncate inline-flex items-center gap-1" style={{ color: "var(--color-text-muted)" }}>
                <Shield className="w-3 h-3" />
                Master
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-theme-muted hover:text-red-400 p-1.5 rounded-md hover:bg-background-alt transition"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0">
        {/* Top header */}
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
                {currentNav?.label || 'Admin'}
              </h1>
              <p className="text-[11px] text-theme-muted hidden sm:block">
                Admin Console · v1.0.0
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <Link
              to="/"
              className="hidden sm:inline-flex text-xs font-semibold text-theme-muted hover:text-theme-text px-3 py-2 rounded-lg hover:bg-background-alt transition"
            >
              View site
            </Link>
            <button
              className="relative text-theme-muted hover:text-theme-text p-2 rounded-lg hover:bg-background-alt transition"
              aria-label="Notifications"
            >
              <Bell className="w-[18px] h-[18px]" />
            </button>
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
                      My Profile
                    </Link>
                    <Link
                      to="/admin/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-theme-text hover:bg-background-alt"
                    >
                      <Settings className="w-4 h-4" />
                      Platform Settings
                    </Link>
                    <button
                      onClick={handleLogout}
                      className="w-full flex items-center gap-2 px-3 py-2 text-sm text-red-600 hover:bg-red-50"
                    >
                      <LogOut className="w-4 h-4" />
                      Sign out
                    </button>
                  </div>
                </>
              )}
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 px-4 lg:px-8 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

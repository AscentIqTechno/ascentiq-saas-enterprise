import { NavLink, Outlet, Link, useNavigate } from 'react-router-dom';
import { useState } from 'react';
import {
  LayoutDashboard, Users, Building2, Calendar, FileText,
  Wallet, Receipt, Settings, LogOut, ArrowLeft, Menu, X, ChevronDown,
  CreditCard,
} from 'lucide-react';
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';

// ═══ Role-based navigation ═══
// hrms_admin and hrms_manager see management menu
// hrms_employee sees self-service menu

const ADMIN_NAV = [
  { section: 'MAIN' },
  { to: '/apps/hrms/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/employees', label: 'Employees', icon: Users },
  { to: '/apps/hrms/dashboard/departments', label: 'Departments', icon: Building2 },
  { to: '/apps/hrms/dashboard/attendance', label: 'Attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/leaves', label: 'Leaves', icon: FileText },
  { to: '/apps/hrms/dashboard/payroll', label: 'Payroll', icon: Wallet },
  { to: '/apps/hrms/dashboard/salary-slips', label: 'Salary Slips', icon: Receipt },
  { to: '/apps/hrms/dashboard/billing', label: 'Billing', icon: CreditCard },
  { to: '/apps/hrms/dashboard/settings', label: 'Settings', icon: Settings },
];

const MANAGER_NAV = [
  { section: 'TEAM' },
  { to: '/apps/hrms/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/employees', label: 'Employees', icon: Users },
  { to: '/apps/hrms/dashboard/attendance', label: 'Attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/leaves', label: 'Leaves', icon: FileText },
  { to: '/apps/hrms/dashboard/salary-slips', label: 'Salary Slips', icon: Receipt },
];

const ACCOUNTANT_NAV = [
  { section: 'FINANCE' },
  { to: '/apps/hrms/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/payroll', label: 'Payroll', icon: Wallet },
  { to: '/apps/hrms/dashboard/salary-slips', label: 'Salary Slips', icon: Receipt },
  { to: '/apps/hrms/dashboard/payouts', label: 'Payouts', icon: CreditCard },
  { to: '/apps/hrms/dashboard/reports', label: 'Reports', icon: FileText },
  { section: 'VIEW ONLY' },
  { to: '/apps/hrms/dashboard/employees', label: 'Employees', icon: Users },
  { to: '/apps/hrms/dashboard/attendance', label: 'Attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/leaves', label: 'Leaves', icon: FileText },
];

const EMPLOYEE_NAV = [
  { section: 'SELF SERVICE' },
  { to: '/apps/hrms/dashboard', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/my-attendance', label: 'My Attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/my-leaves', label: 'My Leaves', icon: FileText },
  { to: '/apps/hrms/dashboard/my-slips', label: 'My Salary Slips', icon: Receipt },
  { to: '/apps/hrms/dashboard/my-profile', label: 'My Profile', icon: Settings },
];

const MY_WORK_SECTION = [
  { section: 'MY WORK' },
  { to: '/apps/hrms/dashboard/my-attendance', label: 'My Attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/my-leaves', label: 'My Leaves', icon: FileText },
  { to: '/apps/hrms/dashboard/my-slips', label: 'My Salary Slips', icon: Receipt },
  { to: '/apps/hrms/dashboard/my-profile', label: 'My Profile', icon: Settings },
];

const getNavForRole = (role) => {
  if (role === 'hrms_employee') return EMPLOYEE_NAV;
  let base = ADMIN_NAV;
  if (role === 'hrms_manager') base = MANAGER_NAV;
  if (role === 'hrms_accountant') base = ACCOUNTANT_NAV;
  if (role === 'hrms_admin') return base;
  return [...base, ...MY_WORK_SECTION];
};

export default function HRMSAdminLayout() {
  const { user, tenant, logout } = useHrmsAuth();
  const navigate = useNavigate();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [userMenuOpen, setUserMenuOpen] = useState(false);

  const handleLogout = async () => {
    await logout();
    navigate('/apps/hrms');
  };

  const initials = (user?.name || '')
    .split(' ')
    .map((s) => s[0])
    .filter(Boolean)
    .slice(0, 2)
    .join('')
    .toUpperCase() || 'HR';

  const NAV = getNavForRole(user?.role);

  return (
    <div className="h-screen overflow-hidden bg-background-alt flex">
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 h-screen bg-background border-r border-theme-border flex flex-col
          transform transition-transform duration-200
          ${sidebarOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        {/* Brand */}
        <div className="h-16 px-4 flex items-center justify-between border-b border-theme-border flex-shrink-0">
          <Link
            to="/apps/hrms/dashboard"
            className="flex items-center gap-2.5 min-w-0"
            onClick={() => setSidebarOpen(false)}
          >
            <div className="w-8 h-8 rounded-lg bg-blue-500 flex items-center justify-center flex-shrink-0">
              <Users className="w-4 h-4 text-white" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="font-bold text-theme-text text-xs leading-tight truncate">
                {tenant?.name || 'HRMS'}
              </div>
              <div className="text-[9px] text-theme-muted leading-tight uppercase tracking-wider">
                HRMS Dashboard
              </div>
            </div>
          </Link>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-theme-muted hover:text-theme-text p-1 flex-shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Back to AscentIQ */}
        <Link
          to="/dashboard/apps"
          className="mx-3 mt-3 px-3 py-2 rounded-lg text-xs font-medium text-theme-muted hover:text-blue-600 hover:bg-blue-50 flex items-center gap-2 transition"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to My Apps
        </Link>

        {/* Nav */}
        <nav className="flex-1 px-3 py-4 space-y-0.5 overflow-y-auto min-h-0">
          {NAV.map((item, idx) => {
            if (item.section) {
              return (
                <div
                  key={'section-' + idx}
                  className="px-3 pt-4 pb-1.5 text-[10px] font-bold text-theme-muted uppercase tracking-wider"
                >
                  {item.section}
                </div>
              );
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-blue-500 text-white shadow-sm'
                      : 'text-theme-text hover:bg-background-alt'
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
        <div className="border-t border-theme-border p-3 flex-shrink-0">
          <div className="flex items-center gap-3 px-2 py-2">
            <div className="w-9 h-9 rounded-full bg-blue-500 flex items-center justify-center flex-shrink-0 overflow-hidden">
              {user?.avatar ? (
                <img src={user.avatar} alt="" className="w-full h-full object-cover" />
              ) : (
                <span className="text-white text-xs font-bold">{initials}</span>
              )}
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-theme-text truncate">
                {user?.name || 'HR User'}
              </div>
              <div className="text-[10px] text-theme-muted truncate capitalize">
                {(user?.role || '').replace('hrms_', '').replace('_', ' ')}
              </div>
            </div>
            <button
              onClick={handleLogout}
              className="text-theme-muted hover:text-red-600 p-1.5 rounded-md hover:bg-red-50 transition"
              title="Sign out"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main */}
      <div className="flex-1 flex flex-col min-w-0 h-screen overflow-hidden">
        {/* Top header */}
        <header className="h-16 bg-background border-b border-theme-border px-4 lg:px-6 flex items-center justify-between sticky top-0 z-20">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden text-theme-muted hover:text-theme-text p-1.5 rounded-lg hover:bg-background-alt"
            >
              <Menu className="w-5 h-5" />
            </button>
            <div className="min-w-0">
              <div className="text-sm font-semibold text-theme-text truncate">
                {tenant?.name || 'HRMS'}
              </div>
              <div className="text-[10px] text-theme-muted truncate">
                HR Management System
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-50 border border-blue-100">
              <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">
                14-Day Trial
              </span>
            </div>
            <div className="relative">
              <button
                onClick={() => setUserMenuOpen((s) => !s)}
                className="flex items-center gap-2 p-1 pl-1 pr-2 rounded-lg hover:bg-background-alt transition"
              >
                <div className="w-7 h-7 rounded-full bg-blue-500 flex items-center justify-center overflow-hidden">
                  {user?.avatar ? (
                    <img src={user.avatar} alt="" className="w-full h-full object-cover" />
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
                      <div className="text-sm font-semibold text-theme-text truncate">{user?.name}</div>
                      <div className="text-xs text-theme-muted truncate">{user?.email}</div>
                    </div>
                    <Link
                      to="/apps/hrms/dashboard/settings"
                      onClick={() => setUserMenuOpen(false)}
                      className="flex items-center gap-2 px-3 py-2 text-sm text-theme-text hover:bg-background-alt"
                    >
                      <Settings className="w-4 h-4" />
                      Settings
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

        {/* Content */}
        <main className="flex-1 overflow-y-auto px-4 lg:px-6 py-6">
          <Outlet />
        </main>
      </div>
    </div>
  );
}

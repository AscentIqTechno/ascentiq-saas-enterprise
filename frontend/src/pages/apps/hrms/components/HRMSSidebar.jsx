import { NavLink, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  LayoutDashboard, Users, Building2, Calendar, FileText,
  Wallet, Receipt, Settings, Menu, X,
  CreditCard, LogOut,
} from 'lucide-react';
import { useHrmsAuth } from '../../../../context/HrmsAuthContext.jsx';

const ADMIN_NAV = [
  { sectionKey: 'nav.main' },
  { to: '/apps/hrms/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/employees', labelKey: 'nav.employees', icon: Users },
  { to: '/apps/hrms/dashboard/departments', labelKey: 'nav.departments', icon: Building2 },
  { to: '/apps/hrms/dashboard/attendance', labelKey: 'nav.attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/leaves', labelKey: 'nav.leaves', icon: FileText },
  { to: '/apps/hrms/dashboard/payroll', labelKey: 'nav.payroll', icon: Wallet },
  { to: '/apps/hrms/dashboard/salary-slips', labelKey: 'nav.salarySlips', icon: Receipt },
  { to: '/apps/hrms/dashboard/settings', labelKey: 'nav.settings', icon: Settings },
];

const MANAGER_NAV = [
  { sectionKey: 'nav.team' },
  { to: '/apps/hrms/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/employees', labelKey: 'nav.employees', icon: Users },
  { to: '/apps/hrms/dashboard/attendance', labelKey: 'nav.attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/leaves', labelKey: 'nav.leaves', icon: FileText },
  { to: '/apps/hrms/dashboard/salary-slips', labelKey: 'nav.salarySlips', icon: Receipt },
];

const ACCOUNTANT_NAV = [
  { sectionKey: 'nav.finance' },
  { to: '/apps/hrms/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/payroll', labelKey: 'nav.payroll', icon: Wallet },
  { to: '/apps/hrms/dashboard/salary-slips', labelKey: 'nav.salarySlips', icon: Receipt },
  { to: '/apps/hrms/dashboard/payouts', labelKey: 'nav.payouts', icon: CreditCard },
  { to: '/apps/hrms/dashboard/reports', labelKey: 'nav.reports', icon: FileText },
  { sectionKey: 'nav.viewOnly' },
  { to: '/apps/hrms/dashboard/employees', labelKey: 'nav.employees', icon: Users },
  { to: '/apps/hrms/dashboard/attendance', labelKey: 'nav.attendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/leaves', labelKey: 'nav.leaves', icon: FileText },
];

const EMPLOYEE_NAV = [
  { sectionKey: 'nav.selfService' },
  { to: '/apps/hrms/dashboard', labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: '/apps/hrms/dashboard/my-attendance', labelKey: 'nav.myAttendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/my-leaves', labelKey: 'nav.myLeaves', icon: FileText },
  { to: '/apps/hrms/dashboard/my-slips', labelKey: 'nav.mySlips', icon: Receipt },
  { to: '/apps/hrms/dashboard/my-profile', labelKey: 'nav.myProfile', icon: Settings },
];

const MY_WORK_SECTION = [
  { sectionKey: 'nav.myWork' },
  { to: '/apps/hrms/dashboard/my-attendance', labelKey: 'nav.myAttendance', icon: Calendar },
  { to: '/apps/hrms/dashboard/my-leaves', labelKey: 'nav.myLeaves', icon: FileText },
  { to: '/apps/hrms/dashboard/my-slips', labelKey: 'nav.mySlips', icon: Receipt },
  { to: '/apps/hrms/dashboard/my-profile', labelKey: 'nav.myProfile', icon: Settings },
];

const getNavForRole = (role) => {
  if (role === 'hrms_employee') return EMPLOYEE_NAV;
  let base = ADMIN_NAV;
  if (role === 'hrms_manager') base = MANAGER_NAV;
  if (role === 'hrms_accountant') base = ACCOUNTANT_NAV;
  if (role === 'hrms_admin') return base;
  return [...base, ...MY_WORK_SECTION];
};

export default function HRMSSidebar({ user, tenant, open, onClose }) {
  const { t } = useTranslation();
  const { logout } = useHrmsAuth();
  const nav = useNavigate();

  const handleLogout = async () => {
    if (!confirm(t('auth.logoutConfirm', 'Log out of HRMS?'))) return;
    await logout();
    nav('/apps/hrms/login', { replace: true });
  };
  const NAV = getNavForRole(user?.role);

  return (
    <>
      {open && (
        <div
          className="fixed inset-0 bg-black/40 z-30 lg:hidden"
          onClick={onClose}
        />
      )}

      <aside
        className={`
          fixed lg:static inset-y-0 left-0 z-40
          w-64 h-screen bg-background border-r border-theme-border flex flex-col
          transform transition-transform duration-200
          ${open ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'}
        `}
      >
        <div className="h-16 px-4 flex items-center justify-between border-b border-theme-border flex-shrink-0">
          <Link
            to="/apps/hrms/dashboard"
            className="flex items-center gap-2.5 min-w-0"
            onClick={onClose}
          >
            <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
              <span className="text-white font-bold text-sm">HR</span>
            </div>
            <div className="min-w-0">
              <div className="font-bold text-sm text-theme-text truncate">
                {tenant?.name || 'HRMS'}
              </div>
              <div className="text-[10px] text-theme-muted truncate">HRMS</div>
            </div>
          </Link>
          <button
            onClick={onClose}
            className="lg:hidden p-1.5 rounded-lg hover:bg-background-alt"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1">
          {NAV.map((item, i) => {
            if (item.sectionKey) {
              return (
                <div key={i} className="px-3 pt-3 pb-1 text-[10px] font-bold text-theme-muted uppercase tracking-widest">
                  {t(item.sectionKey)}
                </div>
              );
            }
            const Icon = item.icon;
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={onClose}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium transition ${
                    isActive
                      ? 'bg-emerald-500/10 text-emerald-600'
                      : 'text-theme-muted hover:text-theme-text hover:bg-background-alt'
                  }`
                }
              >
                <Icon className="w-4 h-4 flex-shrink-0" />
                <span className="truncate">{t(item.labelKey)}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="p-3 border-t border-theme-border flex-shrink-0">
          <button
            onClick={handleLogout}
            className="w-full flex items-center gap-2 px-3 py-2 text-xs text-red-600 hover:bg-red-50 rounded-lg transition mt-1"
          >
            <LogOut className="w-3.5 h-3.5" />
            {t('auth.logout')}
          </button>
        </div>
      </aside>
    </>
  );
}

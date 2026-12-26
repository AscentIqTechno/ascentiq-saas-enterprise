import { useTenantPath } from "../../../../utils/tenantPaths";
import { useParams, NavLink, Link, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "../i18n";
import {
  LayoutDashboard, Users, Building2, Calendar, FileText,
  Wallet, Receipt, Settings, Menu, X,
  CreditCard, LogOut, User,
} from 'lucide-react';
import { useHrmsAuth } from '../../../../context/HrmsAuthContext.jsx';

const ADMIN_NAV = (base) => [
  { sectionKey: 'nav.main' },
  { to: `${base}/dashboard`, labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: `${base}/dashboard/employees`, labelKey: 'nav.employees', icon: Users },
  { to: `${base}/dashboard/departments`, labelKey: 'nav.departments', icon: Building2 },
  { to: `${base}/dashboard/attendance`, labelKey: 'nav.attendance', icon: Calendar },
  { to: `${base}/dashboard/leaves`, labelKey: 'nav.leaves', icon: FileText },
  { to: `${base}/dashboard/payroll`, labelKey: 'nav.payroll', icon: Wallet },
  { to: `${base}/dashboard/salary-slips`, labelKey: 'nav.salarySlips', icon: Receipt },
  { to: `${base}/dashboard/settings`, labelKey: 'nav.settings', icon: Settings },
  { to: `${base}/dashboard/profile`, labelKey: 'nav.profile', icon: User },
];

const MANAGER_NAV = (base) => [
  { sectionKey: 'nav.team' },
  { to: `${base}/dashboard`, labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: `${base}/dashboard/employees`, labelKey: 'nav.employees', icon: Users },
  { to: `${base}/dashboard/attendance`, labelKey: 'nav.attendance', icon: Calendar },
  { to: `${base}/dashboard/leaves`, labelKey: 'nav.leaves', icon: FileText },
  { to: `${base}/dashboard/salary-slips`, labelKey: 'nav.salarySlips', icon: Receipt },
];

const ACCOUNTANT_NAV = (base) => [
  { sectionKey: 'nav.finance' },
  { to: `${base}/dashboard`, labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: `${base}/dashboard/payroll`, labelKey: 'nav.payroll', icon: Wallet },
  { to: `${base}/dashboard/salary-slips`, labelKey: 'nav.salarySlips', icon: Receipt },
  { to: `${base}/dashboard/payouts`, labelKey: 'nav.payouts', icon: CreditCard },
  { to: `${base}/dashboard/reports`, labelKey: 'nav.reports', icon: FileText },
  { sectionKey: 'nav.viewOnly' },
  { to: `${base}/dashboard/employees`, labelKey: 'nav.employees', icon: Users },
  { to: `${base}/dashboard/attendance`, labelKey: 'nav.attendance', icon: Calendar },
  { to: `${base}/dashboard/leaves`, labelKey: 'nav.leaves', icon: FileText },
];

const EMPLOYEE_NAV = (base) => [
  { sectionKey: 'nav.selfService' },
  { to: `${base}/dashboard`, labelKey: 'nav.dashboard', icon: LayoutDashboard, end: true },
  { to: `${base}/dashboard/me/attendance`, labelKey: 'nav.myAttendance', icon: Calendar },
  { to: `${base}/dashboard/me/leaves`, labelKey: 'nav.myLeaves', icon: FileText },
  { to: `${base}/dashboard/me/slips`, labelKey: 'nav.mySlips', icon: Receipt },
  { to: `${base}/dashboard/me/profile`, labelKey: 'nav.myProfile', icon: Settings },
];

const MY_WORK_SECTION = (base) => [
  { sectionKey: 'nav.myWork' },
  { to: `${base}/dashboard/me/attendance`, labelKey: 'nav.myAttendance', icon: Calendar },
  { to: `${base}/dashboard/me/leaves`, labelKey: 'nav.myLeaves', icon: FileText },
  { to: `${base}/dashboard/me/slips`, labelKey: 'nav.mySlips', icon: Receipt },
  { to: `${base}/dashboard/me/profile`, labelKey: 'nav.myProfile', icon: Settings },
];

const getNavForRole = (role, base) => {
  if (role === 'hrms_employee') return EMPLOYEE_NAV(base);
  let nav = ADMIN_NAV(base);
  if (role === "hrms_manager") nav = MANAGER_NAV(base);
  if (role === "hrms_accountant") nav = ACCOUNTANT_NAV(base);
  if (role === "hrms_admin") return nav;
  return [...nav, ...MY_WORK_SECTION(base)];
};

export default function HRMSSidebar({ user, tenant, open, onClose }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const { logout } = useHrmsAuth();
  const nav = useNavigate();
  const { tenantSlug, appSlug } = useParams();
  const { base } = useTenantPath();

  const handleLogout = async () => {
    if (!confirm(t('auth.logoutConfirm', 'Log out of HRMS?'))) return;
    await logout();
    const slug = tenantSlug || tenant?.slug || (window.location.pathname.match(/^\/apps\/([^/]+)\/([^/]+)/) || [])[1];
    const app = appSlug || (window.location.pathname.match(/^\/apps\/([^/]+)\/([^/]+)/) || [])[2] || 'ascentiq-hrms';
    nav(`/apps/${slug}/${app}/login`, { replace: true });
  };
  const NAV = getNavForRole(user?.role, base);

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
            to={`${base}/dashboard`}
            className="flex items-center gap-2.5 min-w-0"
            onClick={onClose}
          >
            {tenant?.logoUrl || tenant?.branding?.logoUrl ? (
              <img
                src={tenant.logoUrl || tenant.branding.logoUrl}
                alt={tenant?.name || 'Workspace'}
                className="w-8 h-8 rounded-lg object-cover flex-shrink-0"
              />
            ) : (
              <div className="w-8 h-8 rounded-lg bg-emerald-500 flex items-center justify-center flex-shrink-0">
                <span className="text-white font-bold text-sm">
                  {(tenant?.name || 'HR').slice(0, 2).toUpperCase()}
                </span>
              </div>
            )}
            <div className="min-w-0">
              <div className="font-bold text-sm text-theme-text truncate">
                {tenant?.name || 'HRMS'}
              </div>
              <div className="text-[10px] text-theme-muted truncate">{tenant?.slug || "HRMS"}</div>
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

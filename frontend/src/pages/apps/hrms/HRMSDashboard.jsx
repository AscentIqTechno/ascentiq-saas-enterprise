import { useTenantPath } from "../../../utils/tenantPaths";
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "./i18n";
import {
  Users, Building2, Calendar, UserCheck, UserX, Clock,
  Plus, ArrowRight, AlertCircle,
  FileText,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';
import Spinner from '../../../components/shared/Spinner.jsx';
import PunchCard from '../../../components/hrms/PunchCard.jsx';

export default function HRMSDashboard() {
  const { base } = useTenantPath();
  const { user, tenant } = useHrmsAuth();
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [finance, setFinance] = useState(null);

  useEffect(() => {
    hrmsApi.getDashboard()
      .then((res) => setStats(res?.data || res))
      .catch((err) => setError(err?.response?.data?.message || t('dashboard.failedLoad')))
      .finally(() => setLoading(false));
  }, []);

  // Accountant also fetches payout summary
  useEffect(() => {
    if (user?.role !== 'hrms_accountant') return;
    hrmsApi.listPayouts?.({ limit: 1 })
      .then((res) => setFinance(res?.data?.summary || res?.summary || null))
      .catch(() => {});
  }, [user?.role]);

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  if (error) {
    return (
      <div className="bg-background rounded-2xl border border-theme-border p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <p className="text-sm text-theme-muted mb-4">{error}</p>
        <Link to={base} className="text-blue-600 text-sm font-semibold">
          {t('common.retry', 'Retry')}
        </Link>
      </div>
    );
  }

  const s = stats?.stats || {};
  const recentHires = stats?.recentHires || [];
  const deptDist = stats?.departmentDistribution || [];

  const KPIS = [
    { label: t('dashboard.totalEmployees'), value: s.totalEmployees ?? 0, icon: Users, color: 'text-blue-600', bg: 'bg-blue-50' },
    { label: t('dashboard.active'), value: s.activeEmployees ?? 0, icon: UserCheck, color: 'text-emerald-600', bg: 'bg-emerald-50' },
    { label: t('dashboard.departments'), value: s.totalDepartments ?? 0, icon: Building2, color: 'text-purple-600', bg: 'bg-purple-50' },
    { label: t('dashboard.onLeave'), value: s.onLeave ?? 0, icon: Calendar, color: 'text-amber-600', bg: 'bg-amber-50' },
  ];

  const isAccountant = user?.role === 'hrms_accountant';
  const isEmployee = user?.role === 'hrms_employee';
  const isAdmin = user?.role === 'hrms_admin' || user?.role === 'hrms_manager';
  const isCompanyEmpty = (s.totalEmployees ?? 0) === 0;

  const TODAY = [
    { label: t('dashboard.presentToday'), value: s.todayPresent ?? 0, icon: UserCheck, color: 'text-emerald-600' },
    { label: t('dashboard.absentToday'), value: s.todayAbsent ?? 0, icon: UserX, color: 'text-red-600' },
    { label: t('dashboard.pendingLeaves'), value: s.pendingLeaves ?? 0, icon: Clock, color: 'text-amber-600' },
  ];

  return (
    <div className="max-w-7xl mx-auto space-y-6 px-4 sm:px-6 lg:px-8 py-6">
      {!isAdmin && <PunchCard userName={user?.name} />}
      {/* Welcome */}
            {/* Welcome — compact, admin only, when tenant has no employees yet */}
            {/* Welcome */}
            {isAdmin && isCompanyEmpty && (
        <div className="bg-gradient-to-br from-blue-600 via-blue-600 to-blue-800 rounded-2xl p-5 text-white relative overflow-hidden">
          <div className="relative z-10">
            <div className="text-[10px] font-medium text-blue-200 uppercase tracking-wider mb-1.5">
              {tenant?.name || 'HRMS'}
            </div>
            <h1 className="text-xl font-bold mb-1">
              {t('dashboard.welcomeBack', { name: user?.name?.split(' ')[0] || 'there' })}
            </h1>
            <p className="text-xs text-blue-100">{t('dashboard.startFirst')}</p>
          </div>
          <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />
        </div>
      )}

      {isAdmin && (
        <>
          {/* Main KPIs */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {KPIS.map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="bg-background rounded-2xl border border-theme-border p-5 hover:shadow-md transition">
                  <div className={`w-10 h-10 rounded-xl ${k.bg} flex items-center justify-center mb-3`}>
                    <Icon className={`w-5 h-5 ${k.color}`} />
                  </div>
                  <div className="text-2xl font-bold text-theme-text mb-0.5">{k.value}</div>
                  <div className="text-xs font-semibold text-theme-text mb-0.5">{k.label}</div>
                </div>
              );
            })}
          </div>

          {/* Today's KPIs */}
          <div className="grid grid-cols-3 gap-4">
            {TODAY.map((k) => {
              const Icon = k.icon;
              return (
                <div key={k.label} className="bg-background rounded-2xl border border-theme-border p-4 flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-background-alt flex items-center justify-center flex-shrink-0">
                    <Icon className={`w-5 h-5 ${k.color}`} />
                  </div>
                  <div>
                    <div className="text-xl font-bold text-theme-text">{k.value}</div>
                    <div className="text-[11px] text-theme-muted">{k.label}</div>
                  </div>
                </div>
              );
            })}
          </div>


        </>
      )}

      {isEmployee && (
        <div className="grid md:grid-cols-3 gap-4">
          <Link to={`${base}/dashboard/me/attendance`} className="bg-background rounded-2xl border border-theme-border p-5 hover:shadow-md transition group">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center mb-3"><Calendar className="w-5 h-5 text-emerald-600" /></div>
            <div className="text-sm font-semibold text-theme-text mb-0.5">{t('nav.myAttendance')}</div>
            <div className="text-xs text-theme-muted flex items-center gap-1">{t('dashboard.viewDetails', 'View')} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" /></div>
          </Link>
          <Link to={`${base}/dashboard/me/leaves`} className="bg-background rounded-2xl border border-theme-border p-5 hover:shadow-md transition group">
            <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center mb-3"><Clock className="w-5 h-5 text-amber-600" /></div>
            <div className="text-sm font-semibold text-theme-text mb-0.5">{t('nav.myLeaves')}</div>
            <div className="text-xs text-theme-muted flex items-center gap-1">{t('dashboard.viewDetails', 'View')} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" /></div>
          </Link>
          <Link to={`${base}/dashboard/me/slips`} className="bg-background rounded-2xl border border-theme-border p-5 hover:shadow-md transition group">
            <div className="w-10 h-10 rounded-xl bg-blue-50 flex items-center justify-center mb-3"><FileText className="w-5 h-5 text-blue-600" /></div>
            <div className="text-sm font-semibold text-theme-text mb-0.5">{t('nav.mySlips')}</div>
            <div className="text-xs text-theme-muted flex items-center gap-1">{t('dashboard.viewDetails', 'View')} <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition" /></div>
          </Link>
        </div>
      )}

      {/* Two columns — hidden for accountant */}
      {isAdmin && (
      <div className="grid lg:grid-cols-2 gap-6">
        {/* Recent Hires */}
        <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">{t('dashboard.recentHires')}</h2>
              <p className="text-xs text-theme-muted">{t('dashboard.last30Days')}</p>
            </div>
            <Link to={`${base}/dashboard/employees`} className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
              {t('common.viewAll')}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-6">
            {recentHires.length === 0 ? (
              <div className="text-center py-8">
                <Users className="w-10 h-10 text-theme-muted mx-auto mb-3 opacity-50" />
                <p className="text-sm text-theme-muted mb-4">{t('dashboard.noRecentHires')}</p>
                <Link
                  to={`${base}/dashboard/employees`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t('dashboard.addEmployee')}
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {recentHires.map((e) => (
                  <Link
                    key={e._id}
                    to={`${base}/dashboard/employees/${e._id}`}
                    className="flex items-center gap-3 p-2 rounded-lg hover:bg-background-alt transition"
                  >
                    <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <span className="text-blue-700 text-xs font-bold">
                        {(e.firstName || '?').charAt(0).toUpperCase()}
                      </span>
                    </div>
                    <div className="min-w-0 flex-1">
                      <div className="text-sm font-semibold text-theme-text truncate">
                        {e.firstName} {e.lastName}
                      </div>
                      <div className="text-xs text-theme-muted truncate">
                        {e.designation || 'No designation'}
                      </div>
                    </div>
                    <ArrowRight className="w-4 h-4 text-theme-muted" />
                  </Link>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Department Distribution */}
        <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">{t('dashboard.byDepartment')}</h2>
              <p className="text-xs text-theme-muted">{t('dashboard.employeeDistribution')}</p>
            </div>
            <Link to={`${base}/dashboard/departments`} className="text-xs font-semibold text-blue-600 hover:text-blue-700 inline-flex items-center gap-1">
              {t('common.manage')}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          <div className="p-6">
            {deptDist.length === 0 ? (
              <div className="text-center py-8">
                <Building2 className="w-10 h-10 text-theme-muted mx-auto mb-3 opacity-50" />
                <p className="text-sm text-theme-muted mb-4">{t('dashboard.noDepartments')}</p>
                <Link
                  to={`${base}/dashboard/departments`}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-700"
                >
                  <Plus className="w-3.5 h-3.5" />
                  {t('common.createDepartment', 'Create department')}
                </Link>
              </div>
            ) : (
              <div className="space-y-3">
                {deptDist.map((d, i) => {
                  const pct = Math.round((d.count / (s.totalEmployees || 1)) * 100);
                  return (
                    <div key={i}>
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-sm font-medium text-theme-text">{d.name}</span>
                        <span className="text-xs font-semibold text-theme-muted">
                          {d.count} · {pct}%
                        </span>
                      </div>
                      <div className="h-2 bg-background-alt rounded-full overflow-hidden">
                        <div className="h-full bg-blue-500 rounded-full transition-all" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>


      )}

      {/* Quick Actions — admin/manager/accountant only */}
      {isAdmin && (
      <div className="bg-background rounded-2xl border border-theme-border p-6">
        <h2 className="text-base font-semibold text-theme-text mb-4">{t('dashboard.quickActions')}</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to={`${base}/dashboard/employees`} className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-blue-500 hover:bg-blue-50 transition group">
            <Plus className="w-5 h-5 text-theme-muted group-hover:text-blue-600" />
            <span className="text-sm font-medium text-theme-text group-hover:text-blue-700">{t('dashboard.addEmployee')}</span>
          </Link>
          <Link to={`${base}/dashboard/departments`} className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-blue-500 hover:bg-blue-50 transition group">
            <Building2 className="w-5 h-5 text-theme-muted group-hover:text-blue-600" />
            <span className="text-sm font-medium text-theme-text group-hover:text-blue-700">{t('dashboard.departments')}</span>
          </Link>
          <Link to={`${base}/dashboard/attendance`} className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-blue-500 hover:bg-blue-50 transition group">
            <Calendar className="w-5 h-5 text-theme-muted group-hover:text-blue-600" />
            <span className="text-sm font-medium text-theme-text group-hover:text-blue-700">{t('dashboard.markAttendance')}</span>
          </Link>
          <Link to={`${base}/dashboard/payroll`} className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-blue-500 hover:bg-blue-50 transition group">
            <Clock className="w-5 h-5 text-theme-muted group-hover:text-blue-600" />
            <span className="text-sm font-medium text-theme-text group-hover:text-blue-700">{t('dashboard.runPayroll')}</span>
          </Link>
        </div>
      </div>
      )}
    </div>
  );
}

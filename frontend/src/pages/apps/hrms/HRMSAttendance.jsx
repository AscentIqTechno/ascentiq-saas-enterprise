import { useEffect, useState, useCallback } from 'react';
import {
  Calendar, AlertCircle, Users, UserCheck, UserX, Clock, Coffee,
  ChevronLeft, ChevronRight, Download, Filter,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const STATUS_STYLES = {
  present:          { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', label: 'Present' },
  absent:           { cls: 'bg-red-50 text-red-700 border-red-200',             label: 'Absent' },
  half_day:         { cls: 'bg-amber-50 text-amber-700 border-amber-200',       label: 'Half day' },
  leave:            { cls: 'bg-blue-50 text-blue-700 border-blue-200',          label: 'Leave' },
  holiday:          { cls: 'bg-purple-50 text-purple-700 border-purple-200',    label: 'Holiday' },
  weekend:          { cls: 'bg-gray-100 text-gray-600 border-gray-200',         label: 'Weekend' },
  work_from_home:   { cls: 'bg-sky-50 text-sky-700 border-sky-200',             label: 'WFH' },
};

const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return '—'; }
};

const todayKey = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};

const thisMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function HRMSAttendance() {
  const [tab, setTab] = useState('today');

  // ── Today tab state ─────────────────────────────────
  const [date, setDate] = useState(todayKey());
  const [todayItems, setTodayItems] = useState([]);
  const [todayTotal, setTodayTotal] = useState(0);
  const [todayLoading, setTodayLoading] = useState(true);
  const [todayError, setTodayError] = useState(null);

  // ── Monthly tab state ───────────────────────────────
  const [month, setMonth] = useState(thisMonth());
  const [monthItems, setMonthItems] = useState([]);
  const [monthPage, setMonthPage] = useState(1);
  const [monthLimit] = useState(30);
  const [monthTotal, setMonthTotal] = useState(0);
  const [monthLoading, setMonthLoading] = useState(true);
  const [monthError, setMonthError] = useState(null);

  // ── Employee filter (shared) ────────────────────────
  const [employees, setEmployees] = useState([]);
  const [employeeFilter, setEmployeeFilter] = useState('');

  useEffect(() => {
    hrmsApi.listEmployees({ limit: 500 })
      .then((res) => {
        const list = res?.data || res?.items || [];
        setEmployees(Array.isArray(list) ? list : []);
      })
      .catch(() => setEmployees([]));
  }, []);

  // ── Load today ──────────────────────────────────────
  const loadToday = useCallback(() => {
    setTodayLoading(true);
    setTodayError(null);
    const params = { date, limit: 200 };
    if (employeeFilter) params.employee = employeeFilter;

    hrmsApi.listAttendance(params)
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setTodayItems(Array.isArray(list) ? list : []);
        setTodayTotal(count);
      })
      .catch((err) => {
        setTodayError(err?.response?.data?.message || 'Failed to load attendance');
        setTodayItems([]);
        setTodayTotal(0);
      })
      .finally(() => setTodayLoading(false));
  }, [date, employeeFilter]);

  // ── Load monthly ────────────────────────────────────
  const loadMonth = useCallback(() => {
    setMonthLoading(true);
    setMonthError(null);
    const params = { month, page: monthPage, limit: monthLimit };
    if (employeeFilter) params.employee = employeeFilter;

    hrmsApi.listAttendance(params)
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setMonthItems(Array.isArray(list) ? list : []);
        setMonthTotal(count);
      })
      .catch((err) => {
        setMonthError(err?.response?.data?.message || 'Failed to load attendance');
        setMonthItems([]);
        setMonthTotal(0);
      })
      .finally(() => setMonthLoading(false));
  }, [month, monthPage, monthLimit, employeeFilter]);

  useEffect(() => { if (tab === 'today') loadToday(); }, [tab, loadToday]);
  useEffect(() => { if (tab === 'monthly') loadMonth(); }, [tab, loadMonth]);

  // ── Summary counts for today ────────────────────────
  const summary = todayItems.reduce((acc, r) => {
    const s = r.status || 'present';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  const monthPages = Math.max(1, Math.ceil(monthTotal / monthLimit));

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">Attendance</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {tab === 'today' ? `${todayTotal} records for ${fmtDate(date)}` : `${monthTotal} records`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <select
            value={employeeFilter}
            onChange={(e) => { setEmployeeFilter(e.target.value); setMonthPage(1); }}
            className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
          >
            <option value="">All employees</option>
            {employees.map((e) => (
              <option key={e._id} value={e._id}>
                {e.firstName} {e.lastName}
              </option>
            ))}
          </select>

          {tab === 'today' ? (
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
            />
          ) : (
            <input
              type="month"
              value={month}
              onChange={(e) => { setMonth(e.target.value); setMonthPage(1); }}
              className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
            />
          )}
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        <div className="border-b border-theme-border flex">
          <button
            onClick={() => setTab('today')}
            className={`px-5 py-3 text-sm font-medium border-b-2 -mb-px transition ${
              tab === 'today'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-theme-muted hover:text-theme-text'
            }`}
          >
            Today
          </button>
          <button
            onClick={() => setTab('monthly')}
            className={`px-5 py-3 text-sm font-medium border-b-2 -mb-px transition ${
              tab === 'monthly'
                ? 'border-blue-500 text-blue-600'
                : 'border-transparent text-theme-muted hover:text-theme-text'
            }`}
          >
            Monthly report
          </button>
        </div>

        {/* ── TODAY TAB ─────────────────────────────────── */}
        {tab === 'today' && (
          <>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3 p-4 border-b border-theme-border">
              {['present', 'absent', 'half_day', 'leave'].map((s) => {
                const st = STATUS_STYLES[s];
                const Icon = s === 'present' ? UserCheck
                          : s === 'absent' ? UserX
                          : s === 'leave' ? Coffee
                          : Clock;
                return (
                  <div key={s} className="bg-background-alt rounded-xl border border-theme-border p-4">
                    <div className={`w-8 h-8 rounded-lg flex items-center justify-center mb-2 border ${st.cls}`}>
                      <Icon className="w-4 h-4" />
                    </div>
                    <div className="text-lg font-bold text-theme-text">{summary[s] || 0}</div>
                    <div className="text-[11px] uppercase tracking-wide text-theme-muted font-semibold">{st.label}</div>
                  </div>
                );
              })}
            </div>

            <div>
              {todayLoading ? (
                <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
              ) : todayError ? (
                <div className="py-16 text-center">
                  <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                  <p className="text-sm text-theme-muted mb-4">{todayError}</p>
                  <button onClick={loadToday} className="text-sm font-semibold text-blue-600">Retry</button>
                </div>
              ) : todayItems.length === 0 ? (
                <div className="py-16 text-center">
                  <Calendar className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
                  <p className="text-sm font-semibold text-theme-text">No attendance on {fmtDate(date)}</p>
                  <p className="text-xs text-theme-muted mt-1">Employees punch in from their dashboard — records appear here</p>
                </div>
              ) : (
                <table className="w-full text-sm">
                  <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                    <tr>
                      <th className="text-left px-5 py-3 font-semibold">Employee</th>
                      <th className="text-left px-5 py-3 font-semibold">ID</th>
                      <th className="text-left px-5 py-3 font-semibold">Status</th>
                      <th className="text-left px-5 py-3 font-semibold">Check-in</th>
                      <th className="text-left px-5 py-3 font-semibold">Check-out</th>
                      <th className="text-left px-5 py-3 font-semibold">Hours</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-theme-border">
                    {todayItems.map((r) => {
                      const st = STATUS_STYLES[r.status] || STATUS_STYLES.present;
                      return (
                        <tr key={r._id} className="hover:bg-background-alt/50">
                          <td className="px-5 py-3 font-medium text-theme-text">
                            {r.employee?.firstName} {r.employee?.lastName || ''}
                          </td>
                          <td className="px-5 py-3 font-mono text-xs text-theme-muted">
                            {r.employee?.employeeId || '—'}
                          </td>
                          <td className="px-5 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                              {st.label}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-theme-muted text-xs">{r.checkIn || '—'}</td>
                          <td className="px-5 py-3 text-theme-muted text-xs">{r.checkOut || '—'}</td>
                          <td className="px-5 py-3 text-theme-muted text-xs">
                            {r.workHours ? `${r.workHours}h` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              )}
            </div>
          </>
        )}

        {/* ── MONTHLY TAB ───────────────────────────────── */}
        {tab === 'monthly' && (
          <>
            {monthLoading ? (
              <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
            ) : monthError ? (
              <div className="py-16 text-center">
                <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
                <p className="text-sm text-theme-muted mb-4">{monthError}</p>
                <button onClick={loadMonth} className="text-sm font-semibold text-blue-600">Retry</button>
              </div>
            ) : monthItems.length === 0 ? (
              <div className="py-16 text-center">
                <Calendar className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
                <p className="text-sm font-semibold text-theme-text">No records for {month}</p>
              </div>
            ) : (
              <>
                <table className="w-full text-sm">
                  <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                    <tr>
                      <th className="text-left px-5 py-3 font-semibold">Date</th>
                      <th className="text-left px-5 py-3 font-semibold">Employee</th>
                      <th className="text-left px-5 py-3 font-semibold">Status</th>
                      <th className="text-left px-5 py-3 font-semibold">Check-in</th>
                      <th className="text-left px-5 py-3 font-semibold">Check-out</th>
                      <th className="text-left px-5 py-3 font-semibold">Hours</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-theme-border">
                    {monthItems.map((r) => {
                      const st = STATUS_STYLES[r.status] || STATUS_STYLES.present;
                      return (
                        <tr key={r._id} className="hover:bg-background-alt/50">
                          <td className="px-5 py-3 text-theme-muted text-xs">{r.dateKey || fmtDate(r.date)}</td>
                          <td className="px-5 py-3 font-medium text-theme-text">
                            {r.employee?.firstName} {r.employee?.lastName || ''}
                            <span className="ml-2 font-mono text-[10px] text-theme-muted">
                              {r.employee?.employeeId || ''}
                            </span>
                          </td>
                          <td className="px-5 py-3">
                            <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                              {st.label}
                            </span>
                          </td>
                          <td className="px-5 py-3 text-theme-muted text-xs">{r.checkIn || '—'}</td>
                          <td className="px-5 py-3 text-theme-muted text-xs">{r.checkOut || '—'}</td>
                          <td className="px-5 py-3 text-theme-muted text-xs">
                            {r.workHours ? `${r.workHours}h` : '—'}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {monthPages > 1 && (
                  <div className="px-5 py-3 border-t border-theme-border flex items-center justify-between">
                    <span className="text-xs text-theme-muted">Page {monthPage} of {monthPages}</span>
                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => setMonthPage((p) => Math.max(1, p - 1))}
                        disabled={monthPage <= 1}
                        className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30"
                      >
                        <ChevronLeft className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => setMonthPage((p) => Math.min(monthPages, p + 1))}
                        disabled={monthPage >= monthPages}
                        className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30"
                      >
                        <ChevronRight className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                )}
              </>
            )}
          </>
        )}
      </div>
    </div>
  );
}

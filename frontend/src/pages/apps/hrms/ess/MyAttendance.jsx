import { useEffect, useState, useCallback } from 'react';
import { Calendar, CheckCircle2, XCircle, Clock, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { hrmsApi } from '../../../../api/apps/hrmsApi.js';
import Spinner from '../../../../components/shared/Spinner.jsx';

const STATUS_STYLES = {
  present:  { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2 },
  absent:   { cls: 'bg-red-50 text-red-700 border-red-200',             icon: XCircle },
  half_day: { cls: 'bg-amber-50 text-amber-700 border-amber-200',       icon: Clock },
  leave:    { cls: 'bg-blue-50 text-blue-700 border-blue-200',          icon: Calendar },
  holiday:  { cls: 'bg-purple-50 text-purple-700 border-purple-200',    icon: Calendar },
  weekend:  { cls: 'bg-gray-100 text-gray-600 border-gray-200',         icon: Calendar },
};

const fmtDate = (d) => {
  if (!d) return '—';
  try {
    return new Date(d).toLocaleDateString('en-IN', { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
  } catch { return '—'; }
};

export default function MyAttendance() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [month, setMonth] = useState(() => { const d = new Date(); return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0'); });

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { page, limit };
    if (month) params.month = month;
    hrmsApi.getMyAttendance(params)
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Failed to load attendance');
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, limit, month]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const summary = items.reduce((acc, r) => {
    const s = r.status || 'present';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">My Attendance</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? 'No records yet' : `${total} records`}
          </p>
        </div>
        <input
          type="month"
          value={month}
           onChange={(e) => { setMonth(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
        />
        {month && (
          <button
            onClick={() => { setMonth(''); setPage(1); }}
            className="ml-2 px-3 py-2 text-xs font-semibold text-theme-muted hover:text-theme-text bg-background-alt border border-theme-border rounded-lg"
          >
            Show all
          </button>
        )}
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        {['present', 'absent', 'half_day', 'leave'].map((s) => {
          const style = STATUS_STYLES[s];
          const Icon = style.icon;
          return (
            <div key={s} className="bg-background rounded-xl border border-theme-border p-4">
              <div className={`w-8 h-8 rounded-lg ${style.cls.split(' ').slice(0, 2).join(' ')} flex items-center justify-center mb-2`}>
                <Icon className="w-4 h-4" />
              </div>
              <div className="text-lg font-bold text-theme-text">{summary[s] || 0}</div>
              <div className="text-[11px] uppercase tracking-wide text-theme-muted font-semibold">
                {s.replace('_', ' ')}
              </div>
            </div>
          );
        })}
      </div>

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-theme-muted mb-4">{error}</p>
            <button onClick={load} className="text-sm font-semibold text-blue-600">Retry</button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <Calendar className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">No attendance records</p>
            <p className="text-xs text-theme-muted mt-1">
              {month ? 'Try a different month' : 'Attendance will appear here once marked by HR'}
            </p>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">Date</th>
                  <th className="text-left px-5 py-3 font-semibold">Status</th>
                  <th className="text-left px-5 py-3 font-semibold">Check-in</th>
                  <th className="text-left px-5 py-3 font-semibold">Check-out</th>
                  <th className="text-left px-5 py-3 font-semibold">Hours</th>
                  <th className="text-left px-5 py-3 font-semibold">Notes</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border">
                {items.map((r) => {
                  const st = STATUS_STYLES[r.status] || STATUS_STYLES.present;
                  return (
                    <tr key={r._id} className="hover:bg-background-alt/50">
                      <td className="px-5 py-3 text-theme-text font-medium">{fmtDate(r.date)}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                          {(r.status || 'present').replace('_', ' ')}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-theme-muted text-xs">{r.checkIn || '—'}</td>
                      <td className="px-5 py-3 text-theme-muted text-xs">{r.checkOut || '—'}</td>
                      <td className="px-5 py-3 text-theme-muted text-xs">{r.hoursWorked ?? '—'}</td>
                      <td className="px-5 py-3 text-theme-muted text-xs">{r.notes || '—'}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-theme-border flex items-center justify-between">
                <span className="text-xs text-theme-muted">Page {page} of {totalPages}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import hrmsI18n from "../i18n";
import { useTranslation } from 'react-i18next';
import { Calendar, CheckCircle2, XCircle, Clock, AlertCircle, ChevronLeft, ChevronRight } from 'lucide-react';
import { hrmsApi } from '../../../../api/apps/hrmsApi.js';
import Spinner from '../../../../components/shared/Spinner.jsx';

const STATUS_STYLES = {
  present:  { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, key: 'present' },
  absent:   { cls: 'bg-red-50 text-red-700 border-red-200',             icon: XCircle,      key: 'absent' },
  half_day: { cls: 'bg-amber-50 text-amber-700 border-amber-200',       icon: Clock,        key: 'halfDay' },
  leave:    { cls: 'bg-blue-50 text-blue-700 border-blue-200',          icon: Calendar,     key: 'leave' },
  holiday:  { cls: 'bg-purple-50 text-purple-700 border-purple-200',    icon: Calendar,     key: 'holiday' },
  weekend:  { cls: 'bg-gray-100 text-gray-600 border-gray-200',         icon: Calendar,     key: 'weekend' },
};

const LOCALE_MAP = { en: 'en-IN', hi: 'hi-IN', ja: 'ja-JP', zh: 'zh-CN' };

export default function MyAttendance() {
  const { t, i18n } = useTranslation(undefined, { i18n: hrmsI18n });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(30);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [month, setMonth] = useState(() => {
    const d = new Date();
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0');
  });

  const loc = LOCALE_MAP[(i18n.language || 'en').slice(0, 2)] || 'en-IN';

  const fmtDate = (d) => {
    if (!d) return '—';
    try {
      return new Date(d).toLocaleDateString(loc, { weekday: 'short', day: '2-digit', month: 'short', year: 'numeric' });
    } catch { return '—'; }
  };

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { page, limit };
    if (month) params.month = month;
    hrmsApi.getMyAttendance(params)
      .then((res) => {
        const list = res?.data?.items || res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || t('attendance.failedLoad'));
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, limit, month, t]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const summary = items.reduce((acc, r) => {
    const s = r.status || 'present';
    acc[s] = (acc[s] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="max-w-5xl mx-auto p-6 space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">{t('attendance.title')}</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? t('attendance.noRecordsYet') : t('attendance.records', { count: total })}
          </p>
        </div>
        <div className="flex items-center gap-2">
          <input
            type="month"
            value={month}
            onChange={(e) => { setMonth(e.target.value); setPage(1); }}
            className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
          {month && (
            <button
              onClick={() => { setMonth(''); setPage(1); }}
              className="px-3 py-2 text-xs font-semibold text-theme-muted hover:text-theme-text bg-background-alt border border-theme-border rounded-lg"
            >
              {t('attendance.showAll')}
            </button>
          )}
        </div>
      </div>

      {/* Compact KPI row — only when there is data */}
      {items.length > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          {['present', 'absent', 'half_day', 'leave'].map((s) => {
            const style = STATUS_STYLES[s];
            const Icon = style.icon;
            return (
              <div key={s} className="bg-background rounded-xl border border-theme-border px-4 py-3 flex items-center gap-3">
                <div className={`w-9 h-9 rounded-lg ${style.cls.split(' ').slice(0, 2).join(' ')} flex items-center justify-center flex-shrink-0`}>
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <div className="text-lg font-bold text-theme-text leading-none">{summary[s] || 0}</div>
                  <div className="text-[10px] uppercase tracking-wide text-theme-muted font-semibold mt-0.5">
                    {t('attendance.' + style.key)}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-16 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <div className="py-12 text-center">
            <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-theme-muted mb-4">{error}</p>
            <button onClick={load} className="text-sm font-semibold text-blue-600">{t('attendance.retry')}</button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-12 text-center">
            <Calendar className="w-10 h-10 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">{t('attendance.noRecords')}</p>
            <p className="text-xs text-theme-muted mt-1">
              {month ? t('attendance.tryDifferentMonth') : t('attendance.markedHint')}
            </p>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">{t('attendance.colDate')}</th>
                  <th className="text-left px-5 py-3 font-semibold">{t('attendance.colStatus')}</th>
                  <th className="text-left px-5 py-3 font-semibold">{t('attendance.colCheckIn')}</th>
                  <th className="text-left px-5 py-3 font-semibold">{t('attendance.colCheckOut')}</th>
                  <th className="text-left px-5 py-3 font-semibold">{t('attendance.colHours')}</th>
                  <th className="text-left px-5 py-3 font-semibold">{t('attendance.colNotes')}</th>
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
                          {t('attendance.' + st.key)}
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
                <span className="text-xs text-theme-muted">{t('attendance.pageOf', { page, total: totalPages })}</span>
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

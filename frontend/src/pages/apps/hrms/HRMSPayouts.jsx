import { useEffect, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Wallet, AlertCircle, CheckCircle2, Clock, XCircle, IndianRupee,
  ChevronLeft, ChevronRight, Download, RotateCw, RefreshCw,
  Loader2,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const INPUT = 'w-full px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30';

const fmtMoney = (paise) => {
  if (paise === null || paise === undefined) return '—';
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format((Number(paise) || 0) / 100);
};

const STATUS_STYLES = {
  paid:      { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, label: 'Paid' },
  pending:   { cls: 'bg-amber-50 text-amber-700 border-amber-200',       icon: Clock,        label: 'Pending' },
  processing:{ cls: 'bg-blue-50 text-blue-700 border-blue-200',          icon: Clock,        label: 'Processing' },
  initiated: { cls: 'bg-blue-50 text-blue-700 border-blue-200',          icon: Clock,        label: 'Initiated' },
  failed:    { cls: 'bg-red-50 text-red-700 border-red-200',             icon: XCircle,      label: 'Failed' },
  reversed:  { cls: 'bg-gray-100 text-gray-600 border-gray-200',         icon: XCircle,      label: 'Reversed' },
};

const thisMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function HRMSPayouts() {
  const navigate = useNavigate();
  const [items, setItems] = useState([]);
  const [summary, setSummary] = useState(null);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [month, setMonth] = useState(thisMonth());
  const [payoutStatus, setPayoutStatus] = useState('');

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { page, limit };
    if (month) params.month = month;
    if (payoutStatus) params.payoutStatus = payoutStatus;

    hrmsApi.listPayouts?.(params)
      .then((res) => {
        const list = res?.data?.data || res?.data || [];
        const count = res?.data?.pagination?.total ?? res?.pagination?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
        setSummary(res?.data?.summary || res?.summary || null);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Failed to load payouts');
        setItems([]);
        setTotal(0);
        setSummary(null);
      })
      .finally(() => setLoading(false));
  }, [page, limit, month, payoutStatus]);

  useEffect(() => { load(); }, [load]);

  const [retrying, setRetrying] = useState(null);
  const retryPayout = async (id) => {
    setRetrying(id);
    try {
      await hrmsApi.retryPayout(id);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || 'Retry failed');
    } finally {
      setRetrying(null);
    }
  };

  const exportCsv = () => {
    const rows = [['Date', 'Employee', 'Emp ID', 'Amount (INR)', 'Mode', 'Status', 'Transaction ID', 'Slip #']];
    items.forEach((s) => {
      const emp = s.employee || {};
      rows.push([
        s.payoutCompletedAt ? new Date(s.payoutCompletedAt).toLocaleDateString('en-IN') : (s.paidAt ? new Date(s.paidAt).toLocaleDateString('en-IN') : ''),
        `${emp.firstName || ''} ${emp.lastName || ''}`.trim(),
        emp.employeeId || '',
        ((s.netPay || 0) / 100).toFixed(2),
        s.payoutMode || '',
        s.paymentStatus === 'paid' ? 'Paid' : (s.payoutStatus || ''),
        s.transactionId || s.payoutId || '',
        s.slipNumber || '',
      ]);
    });
    const csv = rows.map((r) => r.map((c) => `"${c}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `payouts-${month || 'all'}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-6xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">Payouts</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            Audit trail of every salary payment
          </p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={load} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-theme-text border border-theme-border rounded-lg hover:bg-background-alt">
            <RefreshCw className="w-3.5 h-3.5" /> Refresh
          </button>
          <button onClick={exportCsv} disabled={items.length === 0} className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
            <Download className="w-3.5 h-3.5" /> Export CSV
          </button>
        </div>
      </div>

      {/* Summary cards */}
      {summary && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <div className="bg-background rounded-xl border border-theme-border p-4">
            <div className="text-[11px] uppercase tracking-wide text-theme-muted font-semibold mb-1">Total attempts</div>
            <div className="text-2xl font-bold text-theme-text">{summary.total || 0}</div>
          </div>
          <div className="bg-background rounded-xl border border-emerald-200 p-4">
            <div className="text-[11px] uppercase tracking-wide text-emerald-700 font-semibold mb-1">Paid</div>
            <div className="text-2xl font-bold text-emerald-800">{summary.paid || 0}</div>
          </div>
          <div className="bg-background rounded-xl border border-amber-200 p-4">
            <div className="text-[11px] uppercase tracking-wide text-amber-700 font-semibold mb-1">Pending</div>
            <div className="text-2xl font-bold text-amber-800">{summary.pending || 0}</div>
          </div>
          <div className="bg-background rounded-xl border border-red-200 p-4">
            <div className="text-[11px] uppercase tracking-wide text-red-700 font-semibold mb-1">Failed</div>
            <div className="text-2xl font-bold text-red-800">{summary.failed || 0}</div>
          </div>
        </div>
      )}

      {summary && (
        <div className="bg-blue-50 border border-blue-100 rounded-xl p-4 flex items-center justify-between">
          <div className="text-xs font-semibold uppercase text-blue-700">Total paid this period</div>
          <div className="text-2xl font-bold text-blue-800 flex items-center gap-1">
            <IndianRupee className="w-5 h-5" /> {((summary.totalPaise || 0) / 100).toLocaleString('en-IN')}
          </div>
        </div>
      )}

      {/* Filters */}
      <div className="bg-background rounded-2xl border border-theme-border p-4 flex flex-col md:flex-row gap-3">
        <input type="month" value={month} onChange={(e) => { setMonth(e.target.value); setPage(1); }} className={INPUT + ' md:w-auto'} />
        <select value={payoutStatus} onChange={(e) => { setPayoutStatus(e.target.value); setPage(1); }} className={INPUT + ' md:w-auto'}>
          <option value="">All statuses</option>
          <option value="paid">Paid</option>
          <option value="processing">Processing</option>
          <option value="initiated">Initiated</option>
          <option value="failed">Failed</option>
          <option value="reversed">Reversed</option>
        </select>
        {(month || payoutStatus) && (
          <button onClick={() => { setMonth(''); setPayoutStatus(''); setPage(1); }} className="text-xs text-theme-muted hover:text-theme-text">
            Clear filters
          </button>
        )}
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
            <Wallet className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">No payouts yet</p>
            <p className="text-xs text-theme-muted mt-1">
              Paid salary slips will appear here as an audit trail
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">Date</th>
                    <th className="text-left px-5 py-3 font-semibold">Employee</th>
                    <th className="text-right px-5 py-3 font-semibold">Amount</th>
                    <th className="text-left px-5 py-3 font-semibold">Mode</th>
                    <th className="text-left px-5 py-3 font-semibold">Status</th>
                    <th className="text-left px-5 py-3 font-semibold">Transaction ID</th>
                    <th className="text-right px-5 py-3 font-semibold">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {items.map((s) => {
                    const emp = s.employee || {};
                    const isPaid = s.paymentStatus === 'paid';
                    const statusKey = isPaid ? 'paid' : (s.payoutStatus || 'pending');
                    const st = STATUS_STYLES[statusKey] || STATUS_STYLES.pending;
                    const Icon = st.icon;
                    return (
                      <tr key={s._id} className="hover:bg-background-alt/50">
                        <td className="px-5 py-3 text-theme-muted text-xs">
                          {s.payoutCompletedAt ? new Date(s.payoutCompletedAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : (s.paidAt ? new Date(s.paidAt).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }) : '—')}
                        </td>
                        <td className="px-5 py-3">
                          <div className="font-medium text-theme-text">{emp.firstName} {emp.lastName}</div>
                          <div className="text-[10px] font-mono text-theme-muted">{emp.employeeId || ''}</div>
                        </td>
                        <td className="px-5 py-3 text-right font-semibold text-theme-text">{fmtMoney(s.netPay)}</td>
                        <td className="px-5 py-3 text-theme-muted text-xs">{s.payoutMode || '—'}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                            <Icon className="w-3 h-3" /> {st.label}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-[10px] font-mono text-theme-muted truncate max-w-[180px]">
                          {s.transactionId || s.payoutId || '—'}
                        </td>
                        <td className="px-5 py-3 text-right">
                          {statusKey === 'failed' ? (
                            <button
                              onClick={() => retryPayout(s._id)}
                              disabled={retrying === s._id}
                              className="inline-flex items-center gap-1 text-xs font-semibold text-white bg-rose-500 hover:bg-rose-600 px-2.5 py-1 rounded disabled:opacity-50"
                            >
                              {retrying === s._id ? <Loader2 className="w-3 h-3 animate-spin" /> : <RotateCw className="w-3 h-3" />}
                              Retry
                            </button>
                          ) : (
                            <button onClick={() => navigate`/apps/${tenantSlug}/${appSlug}/dashboard/salary-slips`} className="text-xs font-semibold text-blue-600 hover:underline">
                              Open slip
                            </button>
                          )}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>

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

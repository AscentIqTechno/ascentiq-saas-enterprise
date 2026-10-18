import { useEffect, useState, useCallback } from 'react';
import { FileText, Plus, X, AlertCircle, CheckCircle2, XCircle, Clock, Calendar } from 'lucide-react';
import { hrmsApi } from '../../../../api/apps/hrmsApi.js';
import Spinner from '../../../../components/shared/Spinner.jsx';

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

const LEAVE_TYPES = ['casual', 'sick', 'earned', 'maternity', 'paternity', 'unpaid', 'other'];

const STATUS_STYLES = {
  pending:  { cls: 'bg-amber-50 text-amber-700 border-amber-200', icon: Clock, label: 'Pending' },
  approved: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, label: 'Approved' },
  rejected: { cls: 'bg-red-50 text-red-700 border-red-200', icon: XCircle, label: 'Rejected' },
  cancelled:{ cls: 'bg-gray-100 text-gray-600 border-gray-200', icon: X, label: 'Cancelled' },
};

const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return '—'; }
};

export default function MyLeaves() {
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('');
  const [showApply, setShowApply] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { limit: 50 };
    if (statusFilter) params.status = statusFilter;
    hrmsApi.listMyLeaves(params)
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Failed to load leave requests');
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [statusFilter]);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">My Leaves</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? 'No requests yet' : `${total} requests`}
          </p>
        </div>
        <button
          onClick={() => setShowApply(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg shadow-sm"
        >
          <Plus className="w-4 h-4" /> Apply for leave
        </button>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border p-4">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
        >
          <option value="">All statuses</option>
          <option value="pending">Pending</option>
          <option value="approved">Approved</option>
          <option value="rejected">Rejected</option>
        </select>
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
            <FileText className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">No leave requests</p>
            <p className="text-xs text-theme-muted mt-1 mb-4">Apply for your first leave</p>
            <button onClick={() => setShowApply(true)} className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg">
              <Plus className="w-4 h-4" /> Apply
            </button>
          </div>
        ) : (
          <ul className="divide-y divide-theme-border">
            {items.map((l) => {
              const st = STATUS_STYLES[l.status] || STATUS_STYLES.pending;
              const Icon = st.icon;
              return (
                <li key={l._id} className="px-5 py-4 hover:bg-background-alt/50">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="font-semibold text-theme-text capitalize">{l.leaveType || 'Leave'}</span>
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                          <Icon className="w-3 h-3" /> {st.label}
                        </span>
                      </div>
                      <div className="mt-1 flex items-center gap-2 text-xs text-theme-muted">
                        <Calendar className="w-3 h-3" />
                        {fmtDate(l.fromDate || l.startDate)} — {fmtDate(l.toDate || l.endDate)}
                        {(l.totalDays || l.days) ? <span>· {l.totalDays || l.days} day{(l.totalDays || l.days) > 1 ? 's' : ''}</span> : null}
                      </div>
                      {l.reason && <p className="mt-2 text-xs text-theme-muted line-clamp-2">{l.reason}</p>}
                      {l.status === 'rejected' && l.rejectionReason && (
                        <p className="mt-2 text-xs text-red-600">Reason: {l.rejectionReason}</p>
                      )}
                    </div>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>

      {showApply && (
        <ApplyLeaveModal
          onClose={() => setShowApply(false)}
          onSaved={() => { setShowApply(false); load(); }}
        />
      )}
    </div>
  );
}

function ApplyLeaveModal({ onClose, onSaved }) {
  const [form, setForm] = useState({
    leaveType: 'casual',
    startDate: '',
    endDate: '',
    reason: '',
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await hrmsApi.createMyLeave(form);
      onSaved();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to submit');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
          <h3 className="text-base font-semibold text-theme-text">Apply for leave</h3>
          <button onClick={onClose} className="text-theme-muted hover:text-theme-text p-1 rounded-md hover:bg-background-alt">
            <X className="w-4 h-4" />
          </button>
        </div>
        <form onSubmit={submit}>
          <div className="p-6 space-y-4">
            {error && (
              <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                <span>{error}</span>
              </div>
            )}
            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">Leave type *</span>
              <select value={form.leaveType} onChange={(e) => set('leaveType', e.target.value)} className={INPUT} required>
                {LEAVE_TYPES.map((t) => <option key={t} value={t}>{t.charAt(0).toUpperCase() + t.slice(1)}</option>)}
              </select>
            </label>
            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-theme-text mb-1.5">Start date *</span>
                <input type="date" value={form.startDate} onChange={(e) => set('startDate', e.target.value)} className={INPUT} required />
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-theme-text mb-1.5">End date *</span>
                <input type="date" value={form.endDate} onChange={(e) => set('endDate', e.target.value)} className={INPUT} required />
              </label>
            </div>
            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">Reason</span>
              <textarea value={form.reason} onChange={(e) => set('reason', e.target.value)} rows={3} className={INPUT} placeholder="Optional but helpful for approval" />
            </label>
          </div>
          <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">Cancel</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
              {saving ? 'Submitting…' : 'Submit request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

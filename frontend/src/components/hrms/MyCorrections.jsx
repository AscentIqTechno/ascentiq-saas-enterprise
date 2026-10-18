import { useEffect, useState, useCallback } from 'react';
import {
  FileText, Plus, X, AlertCircle, CheckCircle2, XCircle, Clock, Calendar, Loader2,
} from 'lucide-react';
import { hrmsApi } from '../../api/apps/hrmsApi.js';

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

const STATUS_STYLES = {
  pending:  { cls: 'bg-amber-50 text-amber-700 border-amber-200',   icon: Clock,        label: 'Pending' },
  approved: { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, label: 'Approved' },
  rejected: { cls: 'bg-red-50 text-red-700 border-red-200',         icon: XCircle,      label: 'Rejected' },
  cancelled:{ cls: 'bg-gray-100 text-gray-600 border-gray-200',     icon: X,            label: 'Cancelled' },
};

const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return '—'; }
};

export default function MyCorrections() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [showForm, setShowForm] = useState(false);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    hrmsApi.listMyCorrections({ limit: 20 })
      .then((res) => {
        const list = res?.data || res?.items || [];
        setItems(Array.isArray(list) ? list : []);
      })
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load requests'))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  return (
    <div className="bg-background rounded-2xl border border-theme-border p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-sm font-semibold text-theme-text">Correction requests</h2>
          <p className="text-xs text-theme-muted mt-0.5">
            Forgot to punch? Ask HR to fix your attendance.
          </p>
        </div>
        <button
          onClick={() => setShowForm(true)}
          className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg"
        >
          <Plus className="w-3.5 h-3.5" />
          New request
        </button>
      </div>

      {loading ? (
        <div className="py-8 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-theme-muted" /></div>
      ) : error ? (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      ) : items.length === 0 ? (
        <div className="py-8 text-center border border-dashed border-theme-border rounded-lg">
          <FileText className="w-8 h-8 text-theme-muted mx-auto mb-2 opacity-50" />
          <p className="text-xs text-theme-muted">No correction requests yet</p>
        </div>
      ) : (
        <ul className="divide-y divide-theme-border">
          {items.map((c) => {
            const st = STATUS_STYLES[c.status] || STATUS_STYLES.pending;
            const Icon = st.icon;
            return (
              <li key={c._id} className="py-3">
                <div className="flex items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <Calendar className="w-3.5 h-3.5 text-theme-muted" />
                      <span className="text-sm font-medium text-theme-text">{fmtDate(c.date)}</span>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                        <Icon className="w-3 h-3" /> {st.label}
                      </span>
                    </div>
                    <div className="mt-1 text-xs text-theme-muted">
                      Requested: {c.requestedCheckIn || '—'} → {c.requestedCheckOut || '—'}
                      {c.requestedStatus ? ` · ${c.requestedStatus.replace('_', ' ')}` : ''}
                    </div>
                    <div className="mt-1 text-xs text-theme-muted italic">"{c.reason}"</div>
                    {c.status === 'rejected' && c.reviewNote && (
                      <div className="mt-1 text-xs text-red-600">HR: {c.reviewNote}</div>
                    )}
                  </div>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      {showForm && (
        <CorrectionFormModal
          onClose={() => setShowForm(false)}
          onSaved={() => { setShowForm(false); load(); }}
        />
      )}
    </div>
  );
}

function CorrectionFormModal({ onClose, onSaved }) {
  const today = (() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  })();

  const [form, setForm] = useState({
    date: today,
    requestedCheckIn: '',
    requestedCheckOut: '',
    requestedStatus: '',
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
      await hrmsApi.submitCorrection(form);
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
          <h3 className="text-base font-semibold text-theme-text">Request attendance correction</h3>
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
              <span className="block text-xs font-semibold text-theme-text mb-1.5">Date *</span>
              <input
                type="date"
                value={form.date}
                max={today}
                onChange={(e) => set('date', e.target.value)}
                className={INPUT}
                required
              />
            </label>

            <div className="grid grid-cols-2 gap-4">
              <label className="block">
                <span className="block text-xs font-semibold text-theme-text mb-1.5">Check-in time</span>
                <input
                  type="time"
                  value={form.requestedCheckIn}
                  onChange={(e) => set('requestedCheckIn', e.target.value)}
                  className={INPUT}
                />
              </label>
              <label className="block">
                <span className="block text-xs font-semibold text-theme-text mb-1.5">Check-out time</span>
                <input
                  type="time"
                  value={form.requestedCheckOut}
                  onChange={(e) => set('requestedCheckOut', e.target.value)}
                  className={INPUT}
                />
              </label>
            </div>

            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">Status (optional)</span>
              <select value={form.requestedStatus} onChange={(e) => set('requestedStatus', e.target.value)} className={INPUT}>
                <option value="">— Don't change status —</option>
                <option value="present">Present</option>
                <option value="half_day">Half day</option>
                <option value="leave">Leave</option>
                <option value="work_from_home">Work from home</option>
                <option value="absent">Absent</option>
              </select>
            </label>

            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">Reason *</span>
              <textarea
                value={form.reason}
                onChange={(e) => set('reason', e.target.value)}
                rows={3}
                className={INPUT}
                placeholder="e.g. Forgot to punch out at end of day"
                required
              />
            </label>

            <div className="flex gap-2 p-3 rounded-lg bg-blue-50 border border-blue-100 text-xs text-blue-800">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>HR will review your request. Once approved, the attendance record updates automatically.</span>
            </div>
          </div>

          <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
              {saving ? 'Submitting…' : 'Submit request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

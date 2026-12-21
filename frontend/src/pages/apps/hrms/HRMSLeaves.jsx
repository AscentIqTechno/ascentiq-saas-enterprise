import { useTranslation } from "react-i18next";
import hrmsI18n from "./i18n";
import { useEffect, useState, useCallback } from 'react';
import {
  FileText, AlertCircle, CheckCircle2, XCircle, Clock, Calendar,
  ChevronLeft, ChevronRight, X, User, Search,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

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

export default function HRMSLeaves() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [statusFilter, setStatusFilter] = useState('pending');
  const [search, setSearch] = useState('');
  const [acting, setActing] = useState(null);
  const [rejecting, setRejecting] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { page, limit };
    if (statusFilter) params.status = statusFilter;

    hrmsApi.listLeaves(params)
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
  }, [page, limit, statusFilter]);

  useEffect(() => { load(); }, [load]);

  const handleApprove = async (id) => {
    setActing(id);
    try {
      await hrmsApi.approveLeave(id);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to approve');
    } finally {
      setActing(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  // client-side search filter (name + employeeId)
  const filtered = search.trim()
    ? items.filter((l) => {
        const q = search.toLowerCase();
        const emp = l.employee || {};
        return (
          (emp.firstName || '').toLowerCase().includes(q) ||
          (emp.lastName || '').toLowerCase().includes(q) ||
          (emp.employeeId || '').toLowerCase().includes(q)
        );
      })
    : items;

  return (
    <div className="max-w-5xl mx-auto space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">{t("pages.leaves")}</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? t("leaves.noRequests") : t("leaves.total", { count: total })}
          </p>
        </div>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("leaves.searchPlaceholder")}
            className="w-full pl-9 pr-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
        >
          <option value="">{t("leaves.allStatuses")}</option>
          <option value="pending">{t("leaves.pending")}</option>
          <option value="approved">{t("leaves.approved")}</option>
          <option value="rejected">{t("leaves.rejected")}</option>
        </select>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-theme-muted mb-4">{error}</p>
            <button onClick={load} className="text-sm font-semibold text-blue-600">{t("leaves.retry")}</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <FileText className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">
              {search ? 'No matching requests' : statusFilter ? `No ${statusFilter} requests` : 'No leave requests'}
            </p>
            <p className="text-xs text-theme-muted mt-1">
              {search ? 'Try a different search' : 'Employee leave requests appear here'}
            </p>
          </div>
        ) : (
          <>
            <ul className="divide-y divide-theme-border">
              {filtered.map((l) => {
                const st = STATUS_STYLES[l.status] || STATUS_STYLES.pending;
                const Icon = st.icon;
                const emp = l.employee || {};
                const days = l.totalDays || l.days || 1;
                const isActing = acting === l._id;
                return (
                  <li key={l._id} className="p-5 hover:bg-background-alt/30">
                    <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-4">
                      {/* Left: employee + leave details */}
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-3 mb-2">
                          <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                            <span className="text-blue-700 text-xs font-bold">
                              {(emp.firstName?.[0] || '?')}{(emp.lastName?.[0] || '')}
                            </span>
                          </div>
                          <div className="min-w-0">
                            <div className="font-semibold text-theme-text truncate">
                              {emp.firstName} {emp.lastName}
                            </div>
                            <div className="text-xs font-mono text-theme-muted">
                              {emp.employeeId || '—'}
                            </div>
                          </div>
                          <span className={`ml-auto sm:ml-2 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                            <Icon className="w-3 h-3" /> {st.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-2 text-sm">
                          <span className="font-medium text-theme-text capitalize">
                            {l.leaveType || 'Leave'}
                          </span>
                          <span className="text-theme-muted">·</span>
                          <span className="text-theme-muted text-xs flex items-center gap-1">
                            <Calendar className="w-3 h-3" />
                            {fmtDate(l.fromDate || l.startDate)} — {fmtDate(l.toDate || l.endDate)}
                          </span>
                          <span className="text-theme-muted">·</span>
                          <span className="text-theme-muted text-xs">
                            {days} day{days > 1 ? 's' : ''}
                          </span>
                        </div>

                        {l.reason && (
                          <p className="mt-2 text-xs text-theme-muted italic line-clamp-2">
                            "{l.reason}"
                          </p>
                        )}

                        {l.status === 'rejected' && l.rejectionReason && (
                          <p className="mt-2 text-xs text-red-600">
                            Rejection: {l.rejectionReason}
                          </p>
                        )}
                      </div>

                      {/* Right: actions */}
                      {l.status === 'pending' && (
                        <div className="flex items-center gap-2 flex-shrink-0">
                          <button
                            onClick={() => setRejecting(l)}
                            className="px-3 py-1.5 text-xs font-semibold text-red-700 bg-red-50 hover:bg-red-100 border border-red-200 rounded-lg"
                          >
                            Reject
                          </button>
                          <button
                            onClick={() => handleApprove(l._id)}
                            disabled={isActing}
                            className="px-3 py-1.5 text-xs font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-lg disabled:opacity-50 inline-flex items-center gap-1.5"
                          >
                            {isActing ? 'Approving…' : (
                              <>
                                <CheckCircle2 className="w-3.5 h-3.5" /> Approve
                              </>
                            )}
                          </button>
                        </div>
                      )}
                    </div>
                  </li>
                );
              })}
            </ul>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-theme-border flex items-center justify-between">
                <span className="text-xs text-theme-muted">Page {page} of {totalPages}</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setPage((p) => Math.max(1, p - 1))}
                    disabled={page <= 1}
                    className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30"
                  >
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button
                    onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
                    disabled={page >= totalPages}
                    className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30"
                  >
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {rejecting && (
        <RejectLeaveModal
          leave={rejecting}
          onClose={() => setRejecting(null)}
          onDone={() => { setRejecting(null); load(); }}
        />
      )}
    </div>
  );
}

function RejectLeaveModal({ leave, onClose, onDone }) {
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await hrmsApi.rejectLeave(leave._id, reason);
      onDone();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to reject');
    } finally {
      setSaving(false);
    }
  };

  const emp = leave.employee || {};

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
          <h3 className="text-base font-semibold text-theme-text">{t("leaves.rejectTitle")}</h3>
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
            <div className="flex items-center gap-3 p-3 rounded-lg bg-background-alt border border-theme-border">
              <div className="w-9 h-9 rounded-full bg-blue-100 flex items-center justify-center flex-shrink-0">
                <User className="w-4 h-4 text-blue-700" />
              </div>
              <div className="text-sm">
                <div className="font-semibold text-theme-text">
                  {emp.firstName} {emp.lastName}
                </div>
                <div className="text-xs text-theme-muted">
                  {leave.leaveType} · {fmtDate(leave.fromDate || leave.startDate)} — {fmtDate(leave.toDate || leave.endDate)}
                </div>
              </div>
            </div>

            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">Rejection reason *</span>
              <textarea
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                rows={3}
                className={INPUT}
                placeholder={t("leaves.rejectPlaceholder")}
                required
              />
            </label>
          </div>
          <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg disabled:opacity-50">
              {saving ? 'Rejecting…' : 'Reject request'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

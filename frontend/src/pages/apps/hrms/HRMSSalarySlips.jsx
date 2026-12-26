import { useTranslation } from "react-i18next";
import hrmsI18n from "./i18n";
import { useEffect, useState, useCallback } from 'react';
import {
  Receipt, AlertCircle, CheckCircle2, Clock, Loader2, X,
  ChevronLeft, ChevronRight, IndianRupee, Search, Wallet, Zap, Download,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

const fmtMoney = (paise) => {
  if (paise === null || paise === undefined) return '—';
  const r = paise / 100;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(r);
};

const fmtMonth = (m) => {
  if (!m) return '—';
  try {
    const [y, mo] = m.split('-');
    const d = new Date(Number(y), Number(mo) - 1, 1);
    return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  } catch { return m; }
};

const thisMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function HRMSSalarySlips() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [month, setMonth] = useState(thisMonth());
  const [paymentStatus, setPaymentStatus] = useState('');
  const [search, setSearch] = useState('');
  const [detail, setDetail] = useState(null);
  const [selectedIds, setSelectedIds] = useState(new Set());
  const [bulkPaying, setBulkPaying] = useState(false);
  const [bulkResult, setBulkResult] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    const params = { page, limit };
    if (month) params.month = month;
    if (paymentStatus) params.paymentStatus = paymentStatus;

    hrmsApi.listSalarySlips(params)
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Failed to load slips');
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, limit, month, paymentStatus]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  const filtered = search.trim()
    ? items.filter((s) => {
        const q = search.toLowerCase();
        const snap = s.employeeSnapshot || {};
        return (
          (snap.name || '').toLowerCase().includes(q) ||
          (snap.employeeId || '').toLowerCase().includes(q) ||
          (s.slipNumber || '').toLowerCase().includes(q)
        );
      })
    : items;

  const toggleSelect = (id) => {
    setSelectedIds((prev) => {
      const next = new Set(prev);
      if (next.has(id)) next.delete(id); else next.add(id);
      return next;
    });
  };

  const toggleAll = () => {
    const pending = filtered.filter((s) => s.paymentStatus !== 'paid');
    if (selectedIds.size >= pending.length) setSelectedIds(new Set());
    else setSelectedIds(new Set(pending.map((s) => s._id)));
  };

  const paySelected = async () => {
    if (selectedIds.size === 0) return;
    const ids = Array.from(selectedIds);
    setBulkPaying(true);
    setBulkResult(null);
    try {
      const res = await hrmsApi.paySlipsBulk(ids);
      setBulkResult(res?.data || res);
      setSelectedIds(new Set());
      load();
    } catch (err) {
      setBulkResult({ error: err?.response?.data?.message || 'Bulk payout failed' });
    } finally {
      setBulkPaying(false);
    }
  };

  return (
    <div className="max-w-6xl mx-auto p-6 space-y-5 px-6 py-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">{t("pages.salarySlips")}</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? 't("slips.noSlipsYet")' : `${total} slips`}
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-background rounded-2xl border border-theme-border p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder={t("slips.searchPlaceholder")}
            className="w-full pl-9 pr-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30"
          />
        </div>
        <input
          type="month"
          value={month}
          onChange={(e) => { setMonth(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
        />
        <select
          value={paymentStatus}
          onChange={(e) => { setPaymentStatus(e.target.value); setPage(1); }}
          className="px-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg"
        >
          <option value="">{t("slips.allStatuses")}</option>
          <option value="pending">{t("slips.pending")}</option>
          <option value="paid">{t("slips.paid")}</option>
        </select>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-theme-muted mb-4">{error}</p>
            <button onClick={load} className="text-sm font-semibold text-blue-600">{t("slips.retry")}</button>
          </div>
        ) : filtered.length === 0 ? (
          <div className="py-16 text-center">
            <Receipt className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">
              {month ? t("slips.noSlipsForMonth", { month: fmtMonth(month) }) : t("slips.noSlipsYet")}
            </p>
            <p className="text-xs text-theme-muted mt-1">
              {t("slips.noSlipsHint")}
            </p>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">{t("slips.employee")}</th>
                    <th className="w-10 px-3 py-3">
                      <input
                        type="checkbox"
                        onChange={toggleAll}
                        checked={selectedIds.size > 0 && selectedIds.size === filtered.filter((s) => s.paymentStatus !== 'paid').length}
                        className="w-4 h-4 cursor-pointer"
                      />
                    </th>
                    <th className="text-left px-5 py-3 font-semibold">Slip #</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("slips.month")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("slips.netPay")}</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("slips.status")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("slips.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {filtered.map((s) => {
                    const snap = s.employeeSnapshot || {};
                    const isPaid = s.paymentStatus === 'paid';
                    return (
                      <tr key={s._id} className="hover:bg-background-alt/50">
                        <td className="px-3 py-3">
                          <input
                            type="checkbox"
                            checked={selectedIds.has(s._id)}
                            onChange={() => toggleSelect(s._id)}
                            disabled={isPaid}
                            className="w-4 h-4 cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed"
                          />
                        </td>
                        <td className="px-5 py-3">
                          <div className="font-medium text-theme-text">{snap.name || '—'}</div>
                          {snap.employeeId && (
                            <div className="text-xs font-mono text-theme-muted">{snap.employeeId}</div>
                          )}
                        </td>
                        <td className="px-5 py-3 text-xs font-mono text-theme-muted">{s.slipNumber}</td>
                        <td className="px-5 py-3 text-theme-muted text-xs">{s.monthLabel || fmtMonth(s.month)}</td>
                        <td className="px-5 py-3 text-right font-semibold text-theme-text">{fmtMoney(s.netPay)}</td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                            isPaid
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-amber-50 text-amber-700 border-amber-200'
                          }`}>
                            {isPaid ? <CheckCircle2 className="w-3 h-3" /> : <Clock className="w-3 h-3" />}
                            {s.paymentStatus || 'pending'}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right">
                          <button
                            onClick={() => hrmsApi.downloadPayslip(s._id, s.slipNumber)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 px-2.5 py-1 rounded hover:bg-blue-50"
                            title={t("slips.downloadPdf")}
                          >
                            <Download className="w-3.5 h-3.5" />
                            {t("slips.download")}
                          </button>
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

      {detail && (
        <SlipDetailModal
          slip={detail}
          onClose={() => setDetail(null)}
          onMarked={() => { setDetail(null); load(); }}
        />
      )}

      {selectedIds.size > 0 && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 bg-background border border-theme-border rounded-xl shadow-2xl px-4 py-3 flex items-center gap-4">
          <div>
            <div className="text-sm font-semibold text-theme-text">{selectedIds.size} selected</div>
            <div className="text-xs text-theme-muted">
              {fmtMoney(filtered.filter((s) => selectedIds.has(s._id)).reduce((a, s) => a + (s.netPay || 0), 0))}
            </div>
          </div>
          <button
            onClick={paySelected}
            disabled={bulkPaying}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50"
          >
            {bulkPaying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
            {bulkPaying ? 'Paying...' : 'Pay ' + selectedIds.size + ' via RazorpayX'}
          </button>
          <button
            onClick={() => setSelectedIds(new Set())}
            className="text-xs font-semibold text-theme-muted hover:text-theme-text"
          >{t("slips.clear")}</button>
        </div>
      )}

      {bulkResult && (
        <BulkResultModal result={bulkResult} onClose={() => setBulkResult(null)} />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Slip detail + Mark paid
// ════════════════════════════════════════════════════════════════════
function SlipDetailModal({ slip, onClose, onMarked }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [full, setFull] = useState(null);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const [paying, setPaying] = useState(false);
  const [payMsg, setPayMsg] = useState(null);
  const [payErr, setPayErr] = useState(null);
  useEffect(() => {
    hrmsApi.getSalarySlip(slip._id)
      .then((res) => setFull(res?.slip || res?.data?.slip || slip))
      .catch(() => setFull(slip))
      .finally(() => setLoading(false));
  }, [slip]);

  const s = full || slip;
  const snap = s.employeeSnapshot || {};
  const earnings = s.earnings || {};
  const deductions = s.deductions || {};
  const attendance = s.attendance || {};

  const markPaid = async () => {
    setBusy(true);
    setError(null);
    try {
      await hrmsApi.markSlipPaid(s._id, { paidVia: 'bank_transfer' });
      onMarked();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to mark paid');
    } finally {
      setBusy(false);
    }
  };

  const payViaRazorpayX = async () => {
    setPaying(true);
    setPayErr(null);
    setPayMsg(null);
    try {
      const res = await hrmsApi.paySlipViaRazorpayx(s._id, { mode: 'IMPS' });
      const updated = res?.slip || res?.data?.slip;
      if (updated) setFull(updated);
      const txId = updated?.transactionId || updated?.payoutId || '';
      setPayMsg('Payout initiated (' + (updated?.payoutMode || 'IMPS') + '). ID: ' + (txId || '---'));
    } catch (err) {
      setPayErr(err?.response?.data?.message || 'Payout failed');
    } finally {
      setPaying(false);
    }
  };

  const earningRows = [
    ['Basic', earnings.basic],
    ['HRA', earnings.hra],
    ['Conveyance', earnings.conveyance],
    ['Medical allowance', earnings.medicalAllowance],
    ['Special allowance', earnings.specialAllowance],
    ['Other allowances', earnings.otherAllowances],
    ['Bonus', earnings.bonus],
    ['Incentive', earnings.incentive],
  ].filter(([, v]) => v);

  const deductionRows = [
    ['PF', deductions.pf],
    ['ESI', deductions.esi],
    ['Professional tax', deductions.professionalTax],
    ['Income tax', deductions.incomeTax],
    ['Absent deduction', deductions.absentDeduction],
    ['Loan', deductions.loanDeduction],
    ['Advance', deductions.advanceDeduction],
    ['Other', deductions.otherDeductions],
  ].filter(([, v]) => v);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-3xl bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden max-h-[92vh] flex flex-col">
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="text-base font-semibold text-theme-text">
              Salary slip — {s.monthLabel || fmtMonth(s.month)}
            </h3>
            <p className="text-xs text-theme-muted mt-0.5 font-mono">{s.slipNumber}</p>
          </div>
          <button onClick={onClose} className="text-theme-muted hover:text-theme-text p-1 rounded-md hover:bg-background-alt">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {loading ? (
            <div className="py-8 flex justify-center"><Spinner size="lg" /></div>
          ) : (
            <>
              {/* Employee snapshot */}
              <div className="rounded-xl border border-theme-border p-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.employee")}</div>
                    <div className="font-semibold text-theme-text">{snap.name || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.employeeId")}</div>
                    <div className="font-mono text-theme-text">{snap.employeeId || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.designation")}</div>
                    <div className="text-theme-text">{snap.designation || '—'}</div>
                  </div>
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.department")}</div>
                    <div className="text-theme-text">{snap.department || '—'}</div>
                  </div>
                </div>
              </div>

              {/* Attendance */}
              <div className="rounded-xl border border-theme-border p-4">
                <h4 className="text-xs font-bold uppercase tracking-wide text-theme-muted mb-3">{t("slips.attendance")}</h4>
                <div className="grid grid-cols-4 gap-3 text-sm">
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.workingDays")}</div>
                    <div className="font-semibold text-theme-text">{attendance.workingDays || 0}</div>
                  </div>
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.present")}</div>
                    <div className="font-semibold text-emerald-700">{attendance.presentDays || 0}</div>
                  </div>
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.absent")}</div>
                    <div className="font-semibold text-red-700">{attendance.absentDays || 0}</div>
                  </div>
                  <div>
                    <div className="text-xs text-theme-muted">{t("slips.leave")}</div>
                    <div className="font-semibold text-blue-700">{attendance.leaveDays || 0}</div>
                  </div>
                </div>
              </div>

              {/* Earnings + deductions */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="rounded-xl border border-theme-border p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-700 mb-3">{t("slips.earnings")}</h4>
                  <div className="space-y-1.5">
                    {earningRows.length === 0 ? (
                      <div className="text-xs text-theme-muted">{t("slips.noEarnings")}</div>
                    ) : earningRows.map(([label, v]) => (
                      <div key={label} className="flex justify-between text-sm">
                        <span className="text-theme-muted">{label}</span>
                        <span className="text-theme-text font-medium">{fmtMoney(v)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-theme-border flex justify-between text-sm">
                    <span className="font-semibold">{t("slips.gross")}</span>
                    <span className="font-bold">{fmtMoney(earnings.grossEarnings)}</span>
                  </div>
                </div>

                <div className="rounded-xl border border-theme-border p-4">
                  <h4 className="text-xs font-bold uppercase tracking-wide text-red-700 mb-3">{t("slips.deductions")}</h4>
                  <div className="space-y-1.5">
                    {deductionRows.length === 0 ? (
                      <div className="text-xs text-theme-muted">{t("slips.noDeductions")}</div>
                    ) : deductionRows.map(([label, v]) => (
                      <div key={label} className="flex justify-between text-sm">
                        <span className="text-theme-muted">{label}</span>
                        <span className="text-theme-text font-medium">{fmtMoney(v)}</span>
                      </div>
                    ))}
                  </div>
                  <div className="mt-3 pt-3 border-t border-theme-border flex justify-between text-sm">
                    <span className="font-semibold">{t("slips.total")}</span>
                    <span className="font-bold">{fmtMoney(deductions.totalDeductions)}</span>
                  </div>
                </div>
              </div>

              {/* Net pay */}
              <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 flex items-center justify-between">
                <div>
                  <div className="text-xs uppercase tracking-wide font-semibold text-blue-700">{t("slips.netPay")}</div>
                  <div className="text-xs text-blue-700/70">
                    {s.paymentStatus === 'paid' && s.paidAt
                      ? t("slips.paidOn", { date: new Date(s.paidAt).toLocaleDateString("en-IN") })
                      : t("slips.awaitingPayment")}
                  </div>
                </div>
                <div className="text-2xl font-bold text-blue-800 flex items-center gap-1">
                  <IndianRupee className="w-5 h-5" />
                  {((s.netPay || 0) / 100).toLocaleString('en-IN')}
                </div>
              </div>

              {error && (
                <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                  <span>{error}</span>
                </div>
              )}
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-theme-border flex justify-between items-center flex-shrink-0">
          <div>
            {s.paymentStatus !== 'paid' && (
              <div className="flex flex-wrap gap-2 items-center">
                <button
                  onClick={payViaRazorpayX}
                  disabled={paying}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50"
                >
                  {paying ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
                  {paying ? 'Paying…' : 'Pay via RazorpayX'}
                </button>
                <button
                  onClick={markPaid}
                  disabled={busy}
                  className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-theme-text bg-background border border-theme-border hover:bg-background-alt rounded-lg disabled:opacity-50"
                >
                  {busy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Wallet className="w-4 h-4" />}
                  {busy ? 'Marking…' : 'Mark manually'}
                </button>
                {payMsg && <span className="text-xs text-emerald-700">{payMsg}</span>}
                {payErr && <span className="text-xs text-red-600">{payErr}</span>}
              </div>
            )}
          </div>
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">
            {t("slips.close")}
          </button>
        </div>
      </div>
    </div>
  );
}

function BulkResultModal({ result, onClose }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  if (!result) return null;
  const isError = !!result.error;
  const paid = result.paid ?? 0;
  const failed = result.failed ?? 0;
  const results = result.results || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-lg bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between flex-shrink-0">
          <h3 className="text-base font-semibold text-theme-text">{t("slips.bulkPayout")}</h3>
          <button onClick={onClose} className="text-theme-muted hover:text-theme-text p-1 rounded-md hover:bg-background-alt">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 space-y-4">
          {isError ? (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{result.error}</span>
            </div>
          ) : (
            <>
              <div className="grid grid-cols-2 gap-3">
                <div className="rounded-xl border border-emerald-200 bg-emerald-50 p-4">
                  <div className="text-xs font-semibold uppercase text-emerald-700">{t("slips.paid")}</div>
                  <div className="text-2xl font-bold text-emerald-800">{paid}</div>
                </div>
                <div className={`rounded-xl border p-4 ${failed > 0 ? 'border-red-200 bg-red-50' : 'border-theme-border bg-background-alt'}`}>
                  <div className={`text-xs font-semibold uppercase ${failed > 0 ? 'text-red-700' : 'text-theme-muted'}`}>{t("slips.failed")}</div>
                  <div className={`text-2xl font-bold ${failed > 0 ? 'text-red-800' : 'text-theme-text'}`}>{failed}</div>
                </div>
              </div>

              {results.length > 0 && (
                <ul className="divide-y divide-theme-border border border-theme-border rounded-lg overflow-hidden">
                  {results.map((r, i) => (
                    <li key={i} className="px-4 py-2.5 flex items-center justify-between gap-3 text-sm">
                      <div className="min-w-0 flex-1">
                        <div className="font-mono text-xs text-theme-muted truncate">
                          {r.slipNumber || r.id}
                        </div>
                        {r.payoutId && (
                          <div className="text-[10px] font-mono text-theme-muted truncate">
                            {r.payoutId}
                          </div>
                        )}
                        {r.error && (
                          <div className="text-xs text-red-600 truncate">{r.error}</div>
                        )}
                      </div>
                      <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                        r.status === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : r.status === 'skipped'
                          ? 'bg-gray-100 text-gray-600 border-gray-200'
                          : 'bg-red-50 text-red-700 border-red-200'
                      }`}>
                        {r.status || 'failed'}
                      </span>
                    </li>
                  ))}
                </ul>
              )}
            </>
          )}
        </div>

        <div className="px-6 py-4 border-t border-theme-border flex justify-end flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg">
            {t("slips.close")}
          </button>
        </div>
      </div>
    </div>
  );
}

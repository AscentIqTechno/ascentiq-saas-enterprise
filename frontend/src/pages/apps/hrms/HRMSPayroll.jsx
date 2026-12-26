import { useTranslation } from "react-i18next";
import hrmsI18n from "./i18n";
import { useEffect, useState, useCallback } from 'react';
import {
  Wallet, Plus, AlertCircle, Clock, CheckCircle2, Loader2, Trash2,
  ChevronLeft, ChevronRight, X, Users, IndianRupee, Play,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

const STATUS_STYLES = {
  draft:      { cls: 'bg-gray-100 text-gray-700 border-gray-200',       icon: Clock,        labelKey: "payroll.statusDraft" },
  processing: { cls: 'bg-amber-50 text-amber-700 border-amber-200',     icon: Loader2,      labelKey: "payroll.statusProcessing" },
  approved:   { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, labelKey: "payroll.statusApproved" },
  paid:       { cls: 'bg-blue-50 text-blue-700 border-blue-200',        icon: CheckCircle2, labelKey: "payroll.statusPaid" },
  cancelled:  { cls: 'bg-red-50 text-red-700 border-red-200',           icon: X,            labelKey: "payroll.statusCancelled" },
};

const fmtMoney = (paise) => {
  if (paise === null || paise === undefined) return '—';
  const r = paise / 100;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(r);
};

const thisMonth = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`;
};

export default function HRMSPayroll() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(15);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [creating, setCreating] = useState(false);
  const [busy, setBusy] = useState(null);
  const [detail, setDetail] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    hrmsApi.listPayrolls({ page, limit })
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Failed to load payrolls');
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, limit]);

  useEffect(() => { load(); }, [load]);

  const handleProcess = async (id) => {
    setBusy(id);
    try {
      const res = await hrmsApi.processPayroll(id);
      const slipCount = res?.slipCount ?? res?.data?.slipCount;
      load();
      if (slipCount !== undefined) {
        // small toast via alert-free console — refine later
        console.log(`Generated ${slipCount} slips`);
      }
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to process');
    } finally {
      setBusy(null);
    }
  };

  const handleApprove = async (id) => {
    setBusy(id);
    try {
      await hrmsApi.approvePayroll(id);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to approve');
    } finally {
      setBusy(null);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this payroll and all its slips?')) return;
    setBusy(id);
    try {
      await hrmsApi.deletePayroll(id);
      load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete');
    } finally {
      setBusy(null);
    }
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-6xl mx-auto space-y-5 px-6 py-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">{t("pages.payroll")}</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? t("payroll.noRuns") : t("payroll.totalRuns", { count: total })}
          </p>
        </div>
        <button
          onClick={() => setCreating(true)}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg shadow-sm"
        >
          <Plus className="w-4 h-4" /> {t("payroll.newPayroll")}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <Wallet className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">{t("payroll.noRuns")}</p>
            <p className="text-xs text-theme-muted mt-1 mb-4">{t("payroll.noRunsHint")}</p>
            <button
              onClick={() => setCreating(true)}
              className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg"
            >
              <Plus className="w-4 h-4" /> {t("payroll.newPayroll")}
            </button>
          </div>
        ) : (
          <>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">{t("payroll.month")}</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("payroll.status")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("payroll.employees")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("payroll.gross")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("payroll.deductions")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("payroll.net")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("payroll.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {items.map((p) => {
                    const st = STATUS_STYLES[p.status] || STATUS_STYLES.draft;
                    const Icon = st.icon;
                    const isBusy = busy === p._id;
                    return (
                      <tr key={p._id} className="hover:bg-background-alt/50">
                        <td className="px-5 py-3">
                          <button
                            onClick={() => setDetail(p)}
                            className="font-semibold text-theme-text hover:text-blue-600"
                          >
                            {p.monthLabel || p.month}
                          </button>
                        </td>
                        <td className="px-5 py-3">
                          <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                            <Icon className={`w-3 h-3 ${p.status === 'processing' ? 'animate-spin' : ''}`} />
                            {t(st.labelKey)}
                          </span>
                        </td>
                        <td className="px-5 py-3 text-right text-theme-text">{p.employeeCount || 0}</td>
                        <td className="px-5 py-3 text-right text-theme-text">{fmtMoney(p.totalGross)}</td>
                        <td className="px-5 py-3 text-right text-theme-muted">{fmtMoney(p.totalDeductions)}</td>
                        <td className="px-5 py-3 text-right font-semibold text-theme-text">{fmtMoney(p.totalNet)}</td>
                        <td className="px-5 py-3 text-right">
                          <div className="inline-flex items-center gap-1">
                            {p.status === 'draft' && (
                              <button
                                onClick={() => handleProcess(p._id)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-blue-700 bg-blue-50 hover:bg-blue-100 rounded-md disabled:opacity-50"
                              >
                                {isBusy ? <Loader2 className="w-3 h-3 animate-spin" /> : <Play className="w-3 h-3" />}
                                {t("payroll.process")}
                              </button>
                            )}
                            {p.status === 'processing' && (
                              <button
                                onClick={() => handleApprove(p._id)}
                                disabled={isBusy}
                                className="inline-flex items-center gap-1 px-2 py-1 text-xs font-semibold text-emerald-700 bg-emerald-50 hover:bg-emerald-100 rounded-md disabled:opacity-50"
                              >
                                <CheckCircle2 className="w-3 h-3" />
                                {t("payroll.approve")}
                              </button>
                            )}
                            {p.status !== 'paid' && (
                              <button
                                onClick={() => handleDelete(p._id)}
                                disabled={isBusy}
                                className="p-1.5 rounded-md text-theme-muted hover:text-red-600 hover:bg-red-50 disabled:opacity-50"
                                title="Delete"
                              >
                                <Trash2 className="w-4 h-4" />
                              </button>
                            )}
                          </div>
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

      {creating && (
        <CreatePayrollModal
          onClose={() => setCreating(false)}
          onSaved={() => { setCreating(false); load(); }}
        />
      )}

      {detail && (
        <PayrollDetailModal
          payroll={detail}
          onClose={() => setDetail(null)}
        />
      )}
    </div>
  );
}

function CreatePayrollModal({ onClose, onSaved }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [month, setMonth] = useState(thisMonth());
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    try {
      await hrmsApi.createPayroll({ month });
      onSaved();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to create');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-md bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
          <h3 className="text-base font-semibold text-theme-text">{t("payroll.newRun")}</h3>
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
              <span className="block text-xs font-semibold text-theme-text mb-1.5">Payroll month *</span>
              <input type="month" value={month} onChange={(e) => setMonth(e.target.value)} className={INPUT} required />
            </label>
            <p className="text-xs text-theme-muted">
               {t("payroll.draftNote")} 
            </p>
          </div>
          <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
            <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">{t("payroll.cancel")}</button>
            <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
              {saving ? t("payroll.creating") : t("payroll.createDraft")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function PayrollDetailModal({ payroll, onClose }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    hrmsApi.getPayroll(payroll._id)
      .then((res) => setData(res?.data || res))
      .catch(() => setData(null))
      .finally(() => setLoading(false));
  }, [payroll._id]);

  const slips = data?.slips || [];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-4xl bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="text-base font-semibold text-theme-text">
              {payroll.monthLabel || payroll.month}
            </h3>
            <p className="text-xs text-theme-muted mt-0.5">
              {payroll.employeeCount || 0} employees · Net {fmtMoney(payroll.totalNet)}
            </p>
          </div>
          <button onClick={onClose} className="text-theme-muted hover:text-theme-text p-1 rounded-md hover:bg-background-alt">
            <X className="w-4 h-4" />
          </button>
        </div>
        <div className="p-6 overflow-y-auto flex-1">
          {loading ? (
            <div className="py-8 flex justify-center"><Spinner size="lg" /></div>
          ) : slips.length === 0 ? (
            <div className="py-12 text-center">
              <Users className="w-10 h-10 text-theme-muted mx-auto mb-3 opacity-50" />
              <p className="text-sm text-theme-muted">{t("payroll.noSlipsProcess")}</p>
            </div>
          ) : (
            <table className="w-full text-sm">
              <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                <tr>
                  <th className="text-left px-4 py-2 font-semibold">{t("payroll.employee")}</th>
                  <th className="text-left px-4 py-2 font-semibold">Slip #</th>
                  <th className="text-right px-4 py-2 font-semibold">{t("payroll.gross")}</th>
                  <th className="text-right px-4 py-2 font-semibold">{t("payroll.deductions")}</th>
                  <th className="text-right px-4 py-2 font-semibold">{t("payroll.net")}</th>
                  <th className="text-left px-4 py-2 font-semibold">{t("payroll.status")}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border">
                {slips.map((s) => (
                  <tr key={s._id}>
                    <td className="px-4 py-2 text-theme-text">
                      {s.employee?.firstName} {s.employee?.lastName || ''}
                      <div className="text-[10px] text-theme-muted font-mono">
                        {s.employee?.employeeId}
                      </div>
                    </td>
                    <td className="px-4 py-2 text-xs font-mono text-theme-muted">{s.slipNumber}</td>
                    <td className="px-4 py-2 text-right text-theme-text">{fmtMoney(s.earnings?.grossEarnings)}</td>
                    <td className="px-4 py-2 text-right text-theme-muted">{fmtMoney(s.deductions?.totalDeductions)}</td>
                    <td className="px-4 py-2 text-right font-semibold text-theme-text">{fmtMoney(s.netPay)}</td>
                    <td className="px-4 py-2">
                      <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                        s.paymentStatus === 'paid'
                          ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                          : 'bg-amber-50 text-amber-700 border-amber-200'
                      }`}>
                        {s.paymentStatus || 'pending'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
        <div className="px-6 py-4 border-t border-theme-border flex justify-end flex-shrink-0">
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState, useCallback } from 'react';
import hrmsI18n from "../i18n";
import { useTranslation } from 'react-i18next';
import { Receipt, AlertCircle, CheckCircle2, Clock, Download, X, ChevronLeft, ChevronRight, IndianRupee } from 'lucide-react';
import { hrmsApi } from '../../../../api/apps/hrmsApi.js';
import Spinner from '../../../../components/shared/Spinner.jsx';

const PAYMENT_STYLES = {
  paid:    { cls: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: CheckCircle2, labelKey: 'paid' },
  pending: { cls: 'bg-amber-50 text-amber-700 border-amber-200',       icon: Clock,        labelKey: 'pending' },
  failed:  { cls: 'bg-red-50 text-red-700 border-red-200',             icon: AlertCircle,  labelKey: 'failed' },
  on_hold: { cls: 'bg-gray-100 text-gray-600 border-gray-200',         icon: Clock,        labelKey: 'onHold' },
};

const fmtMoney = (paise) => {
  if (paise === null || paise === undefined) return '—';
  // Stored as paise — convert to rupees
  const rupees = paise / 100;
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(rupees);
};

const fmtMonth = (m) => {
  if (!m) return '—';
  // month is typically 'YYYY-MM'
  try {
    const [y, mo] = m.split('-');
    const d = new Date(Number(y), Number(mo) - 1, 1);
    return d.toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
  } catch { return m; }
};

export default function MySlips() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);
    hrmsApi.getMySlips({ page, limit })
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || t('slips.FailedLoad'));
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, limit]);

  useEffect(() => { load(); }, [load]);

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-4xl mx-auto p-6 space-y-5">
      <div>
        <h1 className="text-xl font-bold text-theme-text">{t('slips.Title')}</h1>
        <p className="text-xs text-theme-muted mt-0.5">
          {total === 0 ? t('slips.noSlipsYet') : t('slips.Slips', { count: total })}
        </p>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-theme-muted mb-4">{error}</p>
            <button onClick={load} className="text-sm font-semibold text-blue-600">{t('slips.retry')}</button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <Receipt className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <p className="text-sm font-semibold text-theme-text">{t('slips.NoSlips')}</p>
            <p className="text-xs text-theme-muted mt-1">{t('slips.Hint')}</p>
          </div>
        ) : (
          <>
            <table className="w-full text-sm">
              <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                <tr>
                  <th className="text-left px-5 py-3 font-semibold">{t('slips.ColMonth')}</th>
                  <th className="text-left px-5 py-3 font-semibold">{t('slips.ColSlipNo')}</th>
                  <th className="text-right px-5 py-3 font-semibold">{t('slips.ColNetPay')}</th>
                  <th className="text-left px-5 py-3 font-semibold">{t('slips.ColStatus')}</th>
                  <th className="text-right px-5 py-3 font-semibold">{t('slips.ColActions')}</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-theme-border">
                {items.map((s) => {
                  const st = PAYMENT_STYLES[s.paymentStatus] || PAYMENT_STYLES.pending;
                  const Icon = st.icon;
                  return (
                    <tr key={s._id} className="hover:bg-background-alt/50">
                      <td className="px-5 py-3 font-medium text-theme-text">{s.monthLabel || fmtMonth(s.month)}</td>
                      <td className="px-5 py-3 text-xs font-mono text-theme-muted">{s.slipNumber || '—'}</td>
                      <td className="px-5 py-3 text-right font-semibold text-theme-text">{fmtMoney(s.netPay)}</td>
                      <td className="px-5 py-3">
                        <span className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${st.cls}`}>
                          <Icon className="w-3 h-3" /> {t('slips.' + st.labelKey)}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-right">
                        <button
                            onClick={() => hrmsApi.downloadPayslip(s._id, s.slipNumber)}
                            className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700 px-2.5 py-1 rounded hover:bg-blue-50"
                            title={t('slips.downloadPdf')}
                          >
                            <Download className="w-3.5 h-3.5" /> Download
                          </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-theme-border flex items-center justify-between">
                <span className="text-xs text-theme-muted">{t('slips.PageOf', { page, total: totalPages })}</span>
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

      {selected && (
        <SlipDetailModal slip={selected} onClose={() => setSelected(null)} />
      )}
    </div>
  );
}

function SlipDetailModal({ slip, onClose }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const earnSrc = slip.earnings || {};
  const earnings = [
    [t('slips.Basic'), earnSrc.basic],
    [t('slips.Hra'), earnSrc.hra],
    [t('slips.Conveyance'), earnSrc.conveyance],
    [t('slips.Medical'), earnSrc.medicalAllowance],
    [t('slips.Special'), earnSrc.specialAllowance],
    [t('slips.OtherAllowances'), earnSrc.otherAllowances],
    [t('slips.Bonus'), earnSrc.bonus],
    [t('slips.Incentive'), earnSrc.incentive],
  ].filter(([, v]) => v);

  const dedSrc = slip.deductions || {};
  const deductions = [
    [t('slips.Pf'), dedSrc.pf],
    [t('slips.Esi'), dedSrc.esi],
    [t('slips.ProfessionalTax'), dedSrc.professionalTax],
    [t('slips.IncomeTax'), dedSrc.incomeTax],
    [t('slips.AbsentDeduction'), dedSrc.absentDeduction],
    [t('slips.Loan'), dedSrc.loanDeduction],
    [t('slips.Advance'), dedSrc.advanceDeduction],
    [t('slips.Other'), dedSrc.otherDeductions],
  ].filter(([, v]) => v);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className="relative w-full max-w-2xl bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden max-h-[90vh] flex flex-col">
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between flex-shrink-0">
          <div>
            <h3 className="text-base font-semibold text-theme-text">
              Salary Slip — {slip.monthLabel || fmtMonth(slip.month)}
            </h3>
            {slip.slipNumber && (
              <p className="text-xs text-theme-muted font-mono mt-0.5">{slip.slipNumber}</p>
            )}
          </div>
          <button onClick={onClose} className="text-theme-muted hover:text-theme-text p-1 rounded-md hover:bg-background-alt">
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="p-6 overflow-y-auto space-y-4">
          {slip.employeeSnapshot?.name && (
            <div className="text-sm">
              <div className="font-semibold text-theme-text">{slip.employeeSnapshot.name}</div>
              {slip.employeeSnapshot.employeeId && (
                <div className="text-xs text-theme-muted font-mono">{slip.employeeSnapshot.employeeId}</div>
              )}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-xl border border-theme-border p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-emerald-700 mb-3">{t('slips.earnings')}</h4>
              <div className="space-y-1.5">
                {earnings.length === 0 ? (
                  <div className="text-xs text-theme-muted">{t('slips.noEarnings')}</div>
                ) : earnings.map(([label, v]) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-theme-muted">{label}</span>
                    <span className="text-theme-text font-medium">{fmtMoney(v)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-theme-border flex justify-between text-sm">
                <span className="font-semibold text-theme-text">{t('slips.gross')}</span>
                <span className="font-bold text-theme-text">{fmtMoney(earnSrc.grossEarnings)}</span>
              </div>
            </div>

            <div className="rounded-xl border border-theme-border p-4">
              <h4 className="text-xs font-bold uppercase tracking-wide text-red-700 mb-3">{t('slips.deductions')}</h4>
              <div className="space-y-1.5">
                {deductions.length === 0 ? (
                  <div className="text-xs text-theme-muted">{t('slips.noDeductions')}</div>
                ) : deductions.map(([label, v]) => (
                  <div key={label} className="flex justify-between text-sm">
                    <span className="text-theme-muted">{label}</span>
                    <span className="text-theme-text font-medium">{fmtMoney(v)}</span>
                  </div>
                ))}
              </div>
              <div className="mt-3 pt-3 border-t border-theme-border flex justify-between text-sm">
                <span className="font-semibold text-theme-text">{t('slips.total')}</span>
                <span className="font-bold text-theme-text">{fmtMoney(dedSrc.totalDeductions)}</span>
              </div>
            </div>
          </div>

          <div className="rounded-xl bg-blue-50 border border-blue-100 p-4 flex items-center justify-between">
            <div>
              <div className="text-xs uppercase tracking-wide font-semibold text-blue-700">{t('slips.ColNetPay')}</div>
              <div className="text-xs text-blue-700/70">
                {slip.paymentStatus === 'paid' && slip.paidAt
                  ? t('slips.paidOn', { date: new Date(slip.paidAt).toLocaleDateString('en-IN') })
                  : t('slips.awaitingPayment')}
              </div>
            </div>
            <div className="text-2xl font-bold text-blue-800 flex items-center gap-1">
              <IndianRupee className="w-5 h-5" />
              {((slip.netPay || 0) / 100).toLocaleString('en-IN')}
            </div>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-theme-border flex justify-between items-center flex-shrink-0">
          <button
            onClick={() => hrmsApi.downloadPayslip(slip._id, slip.slipNumber)}
            className="inline-flex items-center gap-1.5 px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg"
          >
            <Download className="w-4 h-4" /> Download PDF
          </button>
          <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">
            Close
          </button>
        </div>
      </div>
    </div>
  );
}

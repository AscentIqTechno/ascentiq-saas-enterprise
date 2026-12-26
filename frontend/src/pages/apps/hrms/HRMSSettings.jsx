import { useTranslation } from "react-i18next";
import hrmsI18n from "./i18n";
import { useEffect, useState, useCallback } from 'react';
import {
  Building2, Clock, Calendar, Wallet, FileText, AlertCircle, Check,
  Loader2, CreditCard, Eye, EyeOff, Zap, CheckCircle2, XCircle, Upload,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

const leaveFields = [
  "sickLeavesPerYear",
  "casualLeavesPerYear",
  "earnedLeavesPerYear",
  "maternityLeavesPerYear",
  "paternityLeavesPerYear",
];

const salaryFields = [
  "basicPercent",
  "hraPercent",
  "pfPercent",
  "esiPercent",
  "professionalTax",
];

export default function HRMSSettings() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [ok, setOk] = useState(false);
  const [form, setForm] = useState(null);

  useEffect(() => {
    hrmsApi.getSettings()
      .then((res) => {
        const s = res?.settings || res?.data?.settings || {};
        setForm({
          companyName: s.companyName || '',
          companyAddress: s.companyAddress || '',
          companyGstin: s.companyGstin || '',
          companyPan: s.companyPan || '',
          companyRegNo: s.companyRegNo || '',
          companyWebsite: s.companyWebsite || '',
          companyPhone: s.companyPhone || '',
          companyEmail: s.companyEmail || '',
          companyLogo: s.companyLogo || '',
          workWeek: s.workWeek || 'mon-fri',
          workingHoursPerDay: s.workingHoursPerDay ?? 8,
          workingDaysPerMonth: s.workingDaysPerMonth ?? 26,
          officeStartTime: s.officeStartTime || '09:00',
          officeEndTime: s.officeEndTime || '18:00',
          lateMarkAfterMinutes: s.lateMarkAfterMinutes ?? 15,
          slipPrefix: s.slipPrefix || 'SLIP',
          slipFooterNote: s.slipFooterNote || '',
          showAadharOnSlip: !!s.showAadharOnSlip,
          showPanOnSlip: s.showPanOnSlip !== false,
          showBankDetailsOnSlip: s.showBankDetailsOnSlip !== false,
          leavePolicy: { ...(s.leavePolicy || {}) },
          salaryDefaults: { ...(s.salaryDefaults || {}) },
        });
      })
      .catch((err) => setError(err?.response?.data?.message || t("settings.failedLoadSettings")))
      .finally(() => setLoading(false));
  }, []);

  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { setError('Logo must be under 3 MB'); return; }

    setUploadingLogo(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await hrmsApi.uploadCompanyLogo(fd);
      const url = res?.logoUrl || res?.data?.logoUrl || res?.settings?.companyLogo || '';
      setForm((f) => ({ ...f, companyLogo: url }));
    } catch (err) {
      setError(err?.response?.data?.message || 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleLogoRemove = async () => {
    try {
      await hrmsApi.deleteCompanyLogo();
      setForm((f) => ({ ...f, companyLogo: '' }));
    } catch (err) {
      setError(err?.response?.data?.message || t("settings.failedRemoveLogo"));
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setNested = (group, k, v) => setForm((f) => ({ ...f, [group]: { ...f[group], [k]: v } }));

  const save = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);
    setOk(false);
    try {
      const payload = {
        ...form,
        workingHoursPerDay: Number(form.workingHoursPerDay) || 8,
        workingDaysPerMonth: Number(form.workingDaysPerMonth) || 26,
        lateMarkAfterMinutes: Number(form.lateMarkAfterMinutes) || 15,
      };
      await hrmsApi.updateSettings(payload);
      setOk(true);
      setTimeout(() => setOk(false), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || t("settings.failedSaveSettings"));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (!form) return null;

  return (
    <div className="max-w-4xl mx-auto space-y-5 px-6 py-5">
      <div>
        <h1 className="text-xl font-bold text-theme-text">{t("pages.settings")}</h1>
        <p className="text-xs text-theme-muted mt-0.5">{t("settings.subtitle")}</p>
      </div>

      <PayoutGatewaySection />

      <form onSubmit={save} className="space-y-5">
        <Section icon={Building2} title={t("settings.companyDetails")}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t("settings.companyLogo")} full>
              <div className="flex items-center gap-4">
                <div className="w-24 h-24 rounded-lg border border-theme-border bg-background-alt flex items-center justify-center overflow-hidden flex-shrink-0">
                  {form.companyLogo ? (
                    <img src={form.companyLogo} alt="logo" className="max-w-full max-h-full object-contain" />
                  ) : (
                    <Building2 className="w-8 h-8 text-theme-muted opacity-40" />
                  )}
                </div>
                <div className="flex-1 space-y-2">
                  <label className="inline-flex items-center gap-2 px-3 py-2 text-xs font-semibold text-blue-600 bg-blue-50 hover:bg-blue-100 rounded-lg cursor-pointer">
                    <Upload className="w-3.5 h-3.5" />
                    {uploadingLogo ? t("settings.uploading") : t("settings.uploadLogo")}
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp,image/svg+xml"
                      className="hidden"
                      onChange={handleLogoUpload}
                      disabled={uploadingLogo}
                    />
                  </label>
                  {form.companyLogo && (
                    <button
                      type="button"
                      onClick={handleLogoRemove}
                      className="block text-xs font-semibold text-red-600 hover:underline"
                    >
                      Remove logo
                    </button>
                  )}
                  <p className="text-[11px] text-theme-muted">{t("settings.logoHint")}</p>
                </div>
              </div>
            </Field>

            <Field label={t("settings.companyName")} full><input value={form.companyName} onChange={(e) => set('companyName', e.target.value)} className={INPUT} /></Field>
            <Field label={t("settings.registeredAddress")} full><textarea value={form.companyAddress} onChange={(e) => set('companyAddress', e.target.value)} rows={2} className={INPUT} /></Field>
            <Field label={t("settings.gstin")}><input value={form.companyGstin} onChange={(e) => set('companyGstin', e.target.value.toUpperCase())} className={`${INPUT} font-mono`} /></Field>
            <Field label={t("settings.companyPan")}><input value={form.companyPan} onChange={(e) => set('companyPan', e.target.value.toUpperCase())} className={`${INPUT} font-mono`} /></Field>
            <Field label={t("settings.regNo")}><input value={form.companyRegNo} onChange={(e) => set('companyRegNo', e.target.value.toUpperCase())} className={`${INPUT} font-mono`} placeholder="U12345MH2020PTC000000" /></Field>
            <Field label={t("settings.website")}><input value={form.companyWebsite} onChange={(e) => set('companyWebsite', e.target.value)} className={INPUT} placeholder="https://company.com" /></Field>
            <Field label={t("settings.phone")}><input value={form.companyPhone} onChange={(e) => set('companyPhone', e.target.value)} className={INPUT} placeholder="+91 22 1234 5678" /></Field>
            <Field label={t("settings.email")}><input type="email" value={form.companyEmail} onChange={(e) => set('companyEmail', e.target.value)} className={INPUT} placeholder="hr@company.com" /></Field>
          </div>
        </Section>

        <Section icon={Clock} title={t("settings.workSchedule")}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label={t("settings.week")}>
              <select value={form.workWeek} onChange={(e) => set('workWeek', e.target.value)} className={INPUT}>
                <option value="mon-fri">Mon – Fri</option>
                <option value="mon-sat">Mon – Sat</option>
                <option value="mon-sun">Mon – Sun</option>
              </select>
            </Field>
            <Field label={t("settings.officeStart")}><input type="time" value={form.officeStartTime} onChange={(e) => set('officeStartTime', e.target.value)} className={INPUT} /></Field>
            <Field label={t("settings.officeEnd")}><input type="time" value={form.officeEndTime} onChange={(e) => set('officeEndTime', e.target.value)} className={INPUT} /></Field>
            <Field label={t("settings.hoursPerDay")}><input type="number" min="1" max="24" value={form.workingHoursPerDay} onChange={(e) => set('workingHoursPerDay', e.target.value)} className={INPUT} /></Field>
            <Field label={t("settings.daysPerMonth")}><input type="number" min="1" max="31" value={form.workingDaysPerMonth} onChange={(e) => set('workingDaysPerMonth', e.target.value)} className={INPUT} /></Field>
            <Field label={t("settings.lateMarkAfter")}><input type="number" min="0" value={form.lateMarkAfterMinutes} onChange={(e) => set('lateMarkAfterMinutes', e.target.value)} className={INPUT} /></Field>
          </div>
        </Section>

        <Section icon={Calendar} title={t("settings.leavePolicy")}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {leaveFields.map((k) => { const label = t("settings." + k); return (<Field key={k} label={label}><input type="number" min="0" value={form.leavePolicy?.[k] ?? 0} onChange={(e) => setNested("leavePolicy", k, Number(e.target.value) || 0)} className={INPUT} /></Field>); })}
          </div>
        </Section>

        <Section icon={Wallet} title={t("settings.salaryDefaults")}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {salaryFields.map((k) => { const label = t(k === "professionalTax" ? "settings.professionalTaxPaise" : "settings." + k); return (<Field key={k} label={label}><input type="number" min="0" step="0.01" value={form.salaryDefaults?.[k] ?? 0} onChange={(e) => setNested("salaryDefaults", k, Number(e.target.value) || 0)} className={INPUT} /></Field>); })}
          </div>
        </Section>

        <Section icon={FileText} title={t("settings.salarySlip")}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Field label={t("settings.slipPrefix")}><input value={form.slipPrefix} onChange={(e) => set('slipPrefix', e.target.value)} className={INPUT} /></Field>
            <Field label={t("settings.footerNote")} full><input value={form.slipFooterNote} onChange={(e) => set('slipFooterNote', e.target.value)} className={INPUT} /></Field>
          </div>
          <div className="mt-3 space-y-2">
            {[
              ['showAadharOnSlip', t("settings.showAadhar")],
              ['showPanOnSlip', t("settings.showPan")],
              ['showBankDetailsOnSlip', t("settings.showBankDetails")],
            ].map(([k, label]) => (
              <label key={k} className="flex items-center gap-2 text-sm text-theme-text cursor-pointer">
                <input type="checkbox" checked={!!form[k]} onChange={(e) => set(k, e.target.checked)} className="w-4 h-4" />
                {label}
              </label>
            ))}
          </div>
        </Section>

        {error && (
          <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
            <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{error}</span>
          </div>
        )}
        {ok && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-start gap-2">
            <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
            <span>{t("settings.saved")}</span>
          </div>
        )}

        <div className="flex justify-end">
          <button type="submit" disabled={saving} className="px-5 py-2.5 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50 inline-flex items-center gap-2">
            {saving ? <><Loader2 className="w-4 h-4 animate-spin" /> {t("settings.saving")}</> : t("settings.saveSettings")}
          </button>
        </div>
      </form>
    </div>
  );
}

function PayoutGatewaySection() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [testing, setTesting] = useState(false);
  const [msg, setMsg] = useState(null);
  const [gateway, setGateway] = useState(null);
  const [showKeySecret, setShowKeySecret] = useState(false);
  const [showWebhook, setShowWebhook] = useState(false);

  const [form, setForm] = useState({
    provider: 'razorpayx', mode: 'mock', enabled: false,
    keyId: '', keySecret: '', accountNumber: '', webhookSecret: '',
  });

  const load = useCallback(() => {
    hrmsApi.getPayoutGateway?.()
      .then((res) => {
        const g = res?.gateway || res?.data?.gateway || {};
        setGateway(g);
        setForm((f) => ({
          ...f,
          provider: g.provider || 'razorpayx',
          mode: g.mode || 'mock',
          enabled: !!g.enabled,
          keyId: g.keyId || '',
          keySecret: '',
          accountNumber: g.accountNumber || '',
          webhookSecret: '',
        }));
      })
      .catch((err) => setMsg({ type: 'err', text: err?.response?.data?.message || t("settings.failedLoad") }))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => { load(); }, [load]);

  const [uploadingLogo, setUploadingLogo] = useState(false);

  const handleLogoUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 3 * 1024 * 1024) { setError('Logo must be under 3 MB'); return; }

    setUploadingLogo(true);
    setError(null);
    try {
      const fd = new FormData();
      fd.append('file', file);
      const res = await hrmsApi.uploadCompanyLogo(fd);
      const url = res?.logoUrl || res?.data?.logoUrl || res?.settings?.companyLogo || '';
      setForm((f) => ({ ...f, companyLogo: url }));
    } catch (err) {
      setError(err?.response?.data?.message || 'Logo upload failed');
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleLogoRemove = async () => {
    try {
      await hrmsApi.deleteCompanyLogo();
      setForm((f) => ({ ...f, companyLogo: '' }));
    } catch (err) {
      setError(err?.response?.data?.message || t("settings.failedRemoveLogo"));
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const saveGateway = async () => {
    setSaving(true); setMsg(null);
    try {
      const payload = { ...form };
      if (!payload.keySecret) delete payload.keySecret;
      if (!payload.webhookSecret) delete payload.webhookSecret;
      const res = await hrmsApi.updatePayoutGateway?.(payload);
      setGateway(res?.gateway || res?.data?.gateway || gateway);
      setForm((f) => ({ ...f, keySecret: '', webhookSecret: '' }));
      setMsg({ type: 'ok', text: t("settings.gatewaySaved") });
    } catch (err) {
      setMsg({ type: 'err', text: err?.response?.data?.message || t("settings.failedSave") });
    } finally { setSaving(false); }
  };

  const testConnection = async () => {
    setTesting(true); setMsg(null);
    try {
      const res = await hrmsApi.testPayoutConnection?.();
      const g = res?.gateway || res?.data?.gateway;
      if (g) setGateway(g);
      setMsg({ type: 'ok', text: res?.message || t("settings.connectionVerified") });
    } catch (err) {
      setMsg({ type: 'err', text: err?.response?.data?.message || t("settings.connectionFailed") });
    } finally { setTesting(false); }
  };

  return (
    <div className="bg-background rounded-2xl border border-theme-border p-6 space-y-4">
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h2 className="text-sm font-semibold text-theme-text flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-theme-muted" /> {t("settings.payoutGateway")}
          </h2>
          <p className="text-xs text-theme-muted mt-0.5">{t("settings.payoutGatewayHint")}</p>
        </div>
        {gateway?.lastTestStatus && (
          <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold border ${
            gateway.lastTestStatus === 'ok'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : 'bg-red-50 text-red-700 border-red-200'
          }`}>
            {gateway.lastTestStatus === 'ok' ? <CheckCircle2 className="w-3.5 h-3.5" /> : <XCircle className="w-3.5 h-3.5" />}
            {gateway.lastTestStatus === 'ok' ? t("settings.connected") : t("settings.failed")}
          </div>
        )}
      </div>

      {loading ? (
        <div className="py-4 flex justify-center"><Loader2 className="w-5 h-5 animate-spin text-theme-muted" /></div>
      ) : (
        <>
          {msg && (
            <div className={`p-3 rounded-lg text-sm flex items-start gap-2 ${
              msg.type === 'ok'
                ? 'bg-emerald-50 border border-emerald-200 text-emerald-700'
                : 'bg-red-50 border border-red-200 text-red-700'
            }`}>
              {msg.type === 'ok' ? <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5" /> : <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />}
              <span>{msg.text}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <Field label={t("settings.provider")}>
              <select value={form.provider} onChange={(e) => set('provider', e.target.value)} className={INPUT}>
                <option value="razorpayx">RazorpayX</option>
              </select>
            </Field>
            <Field label={t("settings.mode")}>
              <select value={form.mode} onChange={(e) => set('mode', e.target.value)} className={INPUT}>
                <option value="mock">{t("settings.modeMock")}</option>
                <option value="test">{t("settings.modeTest")}</option>
                <option value="live">{t("settings.modeLive")}</option>
              </select>
            </Field>
            <Field label={t("settings.enabled")}>
              <label className="flex items-center gap-2 mt-2 cursor-pointer">
                <input type="checkbox" checked={!!form.enabled} onChange={(e) => set('enabled', e.target.checked)} className="w-4 h-4" />
                <span className="text-sm text-theme-text">{t("settings.usePayouts")}</span>
              </label>
            </Field>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-3 border-t border-theme-border">
            <Field label={t("settings.keyId")}>
              <input value={form.keyId} onChange={(e) => set('keyId', e.target.value)} className={`${INPUT} font-mono`} placeholder="rzp_test_xxxxxxxxxxxx" />
            </Field>
            <Field label={t("settings.keySecret")}>
              <div className="relative">
                <input
                  type={showKeySecret ? 'text' : 'password'}
                  value={form.keySecret}
                  onChange={(e) => set('keySecret', e.target.value)}
                  className={`${INPUT} font-mono pr-10`}
                  placeholder={gateway?.hasKeySecret ? `Saved (${gateway.keySecretMasked || '••••'}) — leave blank to keep` : 'rzp_test_secret_xxxxxxxx'}
                />
                <button type="button" onClick={() => setShowKeySecret((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-theme-muted" tabIndex={-1}>
                  {showKeySecret ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Field>
            <Field label={t("settings.accountNumber")}>
              <input value={form.accountNumber} onChange={(e) => set('accountNumber', e.target.value)} className={`${INPUT} font-mono`} placeholder="1234567890" />
            </Field>
            <Field label={t("settings.webhookSecret")}>
              <div className="relative">
                <input
                  type={showWebhook ? 'text' : 'password'}
                  value={form.webhookSecret}
                  onChange={(e) => set('webhookSecret', e.target.value)}
                  className={`${INPUT} font-mono pr-10`}
                  placeholder={gateway?.hasWebhookSecret ? 'Saved — leave blank to keep' : 'whsec_xxxxx'}
                />
                <button type="button" onClick={() => setShowWebhook((s) => !s)} className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-theme-muted" tabIndex={-1}>
                  {showWebhook ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </Field>
          </div>

          <div className="flex flex-wrap gap-2 pt-3 border-t border-theme-border">
            <button type="button" onClick={saveGateway} disabled={saving} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
              {saving ? t("settings.saving") : t("settings.saveGateway")}
            </button>
            <button type="button" onClick={testConnection} disabled={testing || !gateway?.hasKeySecret} className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-theme-text border border-theme-border hover:bg-background-alt rounded-lg disabled:opacity-50">
              {testing ? <Loader2 className="w-4 h-4 animate-spin" /> : <Zap className="w-4 h-4" />}
              {testing ? t("settings.testing") : t("settings.testConnection")}
            </button>
          </div>

          <p className="text-[11px] text-theme-muted">{t("settings.secretsHint")}</p>
        </>
      )}
    </div>
  );
}

function Section({ icon: Icon, title, children }) {
  return (
    <div className="bg-background rounded-2xl border border-theme-border p-6 space-y-4">
      <h2 className="text-sm font-semibold text-theme-text flex items-center gap-2">
        <Icon className="w-4 h-4 text-theme-muted" /> {title}
      </h2>
      {children}
    </div>
  );
}

function Field({ label, children, full }) {
  return (
    <label className={`block ${full ? 'md:col-span-2' : ''}`}>
      <span className="block text-xs font-semibold text-theme-text mb-1.5">{label}</span>
      {children}
    </label>
  );
}

import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../api/adminApi.js';
import Spinner from '../../components/shared/Spinner.jsx';

const DEFAULTS = {
  provider: 'razorpay',
  apiKey: '',
  secret: '',
  webhookSecret: '',
  sandbox: true,
  successUrl: '',
  cancelUrl: '',
  enabled: false,
  _apiKeySet: false,
  _secretSet: false,
  _webhookSecretSet: false,
};

function normalizePayments(raw = {}) {
  return {
    provider: raw.provider || 'razorpay',
    apiKey: raw.apiKey || '',
    secret: '',
    webhookSecret: '',
    sandbox: raw.sandbox !== undefined ? !!raw.sandbox : true,
    successUrl: raw.successUrl || '',
    cancelUrl: raw.cancelUrl || '',
    enabled: !!raw.enabled,
    _apiKeySet: !!raw.apiKeySet || !!raw.apiKey,
    _secretSet: !!raw.secretSet,
    _webhookSecretSet: !!raw.webhookSecretSet,
  };
}

export default function AdminPayments() {
  const { t } = useTranslation();
  const [draft, setDraft] = useState(null);
  const baselineRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSettings();
      const data = res?.data?.settings || res?.data || res;
      const pm = normalizePayments(data?.payments || {});
      setDraft(JSON.parse(JSON.stringify(pm)));
      baselineRef.current = JSON.parse(JSON.stringify(pm));
    } catch (err) {
      setError(err?.response?.data?.message || t('adminPayments.failedLoad'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const dirty = draft && baselineRef.current && JSON.stringify(draft) !== JSON.stringify(baselineRef.current);
  const setField = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true); setError(null); setSuccess(null);
    try {
      const pm = {
        provider: 'razorpay',
        apiKey: (draft.apiKey || '').trim(),
        secret: (draft.secret || '').trim(),
        webhookSecret: (draft.webhookSecret || '').trim(),
        successUrl: draft.successUrl || '',
        cancelUrl: draft.cancelUrl || '',
        sandbox: !!draft.sandbox,
        enabled: !!draft.enabled,
      };

      // Never overwrite existing credentials with blank / placeholder / email
      const badKey = !pm.apiKey || /@/.test(pm.apiKey) || /^\*+$/.test(pm.apiKey);
      if (badKey) delete pm.apiKey;
      if (!pm.secret) delete pm.secret;
      if (!pm.webhookSecret) delete pm.webhookSecret;

      const res = await adminApi.updateSettings({ payments: pm });
      const data = res?.data?.settings || res?.data || res;
      const saved = normalizePayments(data?.payments || {});
      setDraft(JSON.parse(JSON.stringify(saved)));
      baselineRef.current = JSON.parse(JSON.stringify(saved));
      setSuccess(t('adminPayments.saved'));
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      setError(err?.response?.data?.message || t('adminPayments.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (!draft) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">{t('adminPayments.title')}</h1>
          <p className="text-sm text-theme-muted">{t('adminPayments.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <button
              onClick={() => { setDraft(JSON.parse(JSON.stringify(baselineRef.current))); setError(null); }}
              className="px-4 py-2 text-xs font-semibold text-theme-muted hover:text-theme-text"
            >
              {t('adminPayments.reset')}
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!dirty || saving}
            className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-40"
          >
            {saving ? t('adminPayments.saving') : t('adminPayments.save')}
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}
      {success && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-700">{success}</div>}

      <div className="bg-background rounded-2xl border border-theme-border p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminPayments.provider')}</label>
          <select value="razorpay" disabled className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm bg-background-alt outline-none">
            <option value="razorpay">{t('adminPayments.providerRazorpay')}</option>
          </select>
        </div>

        <Field
          name="rzp-key-id"
          autoComplete="off"
          label={t('adminPayments.apiKey')}
          value={draft.apiKey || ''}
          onChange={(v) => setField({ apiKey: v })}
          placeholder={draft._apiKeySet ? t('adminPayments.secretKeep') : 'rzp_test_...'}
        />
        <Field
          name="rzp-key-secret"
          autoComplete="new-password"
          label={t('adminPayments.secret')}
          type="password"
          value={draft.secret || ''}
          onChange={(v) => setField({ secret: v })}
          placeholder={draft._secretSet ? t('adminPayments.secretKeep') : ''}
        />
        <Field
          name="rzp-webhook-secret"
          autoComplete="new-password"
          label={t('adminPayments.webhookSecret')}
          type="password"
          value={draft.webhookSecret || ''}
          onChange={(v) => setField({ webhookSecret: v })}
          placeholder={draft._webhookSecretSet ? t('adminPayments.secretKeep') : ''}
        />

        <div className="grid grid-cols-2 gap-4">
          <Field label={t('adminPayments.successUrl')} value={draft.successUrl} onChange={(v) => setField({ successUrl: v })} placeholder="https://..." />
          <Field label={t('adminPayments.cancelUrl')} value={draft.cancelUrl} onChange={(v) => setField({ cancelUrl: v })} placeholder="https://..." />
        </div>

        <Toggle label={t('adminPayments.sandbox')} description={t('adminPayments.sandboxDesc')} value={!!draft.sandbox} onChange={(v) => setField({ sandbox: v })} />
        <Toggle label={t('adminPayments.enabled')} description={t('adminPayments.enabledDesc')} value={!!draft.enabled} onChange={(v) => setField({ enabled: v })} />
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder, type = 'text', name, autoComplete }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-theme-muted mb-1.5">{label}</label>
      <input
        type={type}
        name={name}
        autoComplete={autoComplete || 'off'}
        spellCheck={false}
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
      />
    </div>
  );
}

function Toggle({ label, description, value, onChange }) {
  return (
    <div className="flex items-start justify-between gap-6 pt-2">
      <div>
        <div className="text-sm font-semibold text-theme-text mb-1">{label}</div>
        <div className="text-xs text-theme-muted max-w-md">{description}</div>
      </div>
      <button
        type="button"
        onClick={() => onChange(!value)}
        className={`relative w-12 h-7 rounded-full transition ${value ? 'bg-emerald-500' : 'bg-gray-300'} flex-shrink-0`}
      >
        <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-background rounded-full shadow transition-transform ${value ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}

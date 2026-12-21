import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../api/adminApi.js';
import Spinner from '../../components/shared/Spinner.jsx';

export default function AdminSettings() {
  const { t } = useTranslation();
  const [settings, setSettings] = useState(null);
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
      const data = res?.data?.settings || res?.settings || res?.data || res;
      setSettings(data);
      setDraft(JSON.parse(JSON.stringify(data)));
      baselineRef.current = JSON.parse(JSON.stringify(data));
    } catch (err) {
      setError(err?.response?.data?.message || t('adminSettings.failedLoad'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const dirty = draft && baselineRef.current && JSON.stringify(draft) !== JSON.stringify(baselineRef.current);

  const setField = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await adminApi.updateSettings(draft);
      const returned = res?.data?.settings || res?.settings || (res?.data && Object.keys(res.data).length > 1 ? res.data : draft);
      setSettings(returned);
      setDraft(JSON.parse(JSON.stringify(returned)));
      baselineRef.current = JSON.parse(JSON.stringify(returned));
      setSuccess(t('adminSettings.saved'));
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      setError(err?.response?.data?.message || t('adminSettings.saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const handleReset = () => {
    if (baselineRef.current) setDraft(JSON.parse(JSON.stringify(baselineRef.current)));
    setError(null);
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (!draft) return <div className="text-center py-20 text-sm text-theme-muted">{t('adminSettings.noSettings')}</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">{t('adminSettings.title')}</h1>
          <p className="text-sm text-theme-muted">{t('adminSettings.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <button onClick={handleReset} disabled={saving} className="px-4 py-2 text-xs font-semibold text-theme-muted hover:text-theme-text">
              {t('adminSettings.reset')}
            </button>
          )}
          <button
            onClick={handleSave}
            disabled={!dirty || saving}
            className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-40"
          >
            {saving ? t('adminSettings.saving') : t('adminSettings.save')}
          </button>
        </div>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}
      {success && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-700">{success}</div>}

      <div className="bg-background rounded-2xl border border-theme-border divide-y divide-gray-100">
        <Toggle
          label={t('adminSettings.freeModeLabel')}
          description={t('adminSettings.freeModeDesc')}
          value={!!draft.freeMode}
          onChange={(v) => setField({ freeMode: v })}
          disabled={saving}
        />
        <Toggle
          label={t('adminSettings.subsLabel')}
          description={t('adminSettings.subsDesc')}
          value={!!draft.subscriptionsEnabled}
          onChange={(v) => setField({ subscriptionsEnabled: v })}
          disabled={saving}
        />
        <Toggle
          label={t('adminSettings.signupLabel')}
          description={t('adminSettings.signupDesc')}
          value={!!draft.signupOpen}
          onChange={(v) => setField({ signupOpen: v })}
          disabled={saving}
        />
        <Toggle
          label={t('adminSettings.maintLabel')}
          description={t('adminSettings.maintDesc')}
          value={!!draft.maintenanceMode}
          onChange={(v) => setField({ maintenanceMode: v })}
          disabled={saving}
        />

        <div className="p-6">
          <label className="block text-sm font-semibold text-theme-text mb-1">{t('adminSettings.trialLabel')}</label>
          <p className="text-xs text-theme-muted mb-3">{t('adminSettings.trialDesc')}</p>
          <input
            type="number"
            min="0"
            max="90"
            value={draft.trialDays ?? 14}
            onChange={(e) => setField({ trialDays: Number(e.target.value) })}
            disabled={saving}
            className="w-32 px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
          />
        </div>

        <div className="p-6">
          <label className="block text-sm font-semibold text-theme-text mb-1">{t('adminSettings.announceLabel')}</label>
          <p className="text-xs text-theme-muted mb-3">{t('adminSettings.announceDesc')}</p>
          <input
            type="text"
            placeholder={t('adminSettings.announcePlaceholder')}
            value={draft.announcement?.message || ''}
            onChange={(e) => setField({
              announcement: { ...(draft.announcement || {}), message: e.target.value, enabled: !!e.target.value },
            })}
            disabled={saving}
            className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
          />
        </div>
      </div>
    </div>
  );
}

function Toggle({ label, description, value, onChange, disabled }) {
  return (
    <div className="p-6 flex items-start justify-between gap-6">
      <div>
        <div className="text-sm font-semibold text-theme-text mb-1">{label}</div>
        <div className="text-xs text-theme-muted max-w-md">{description}</div>
      </div>
      <button
        onClick={() => onChange(!value)}
        disabled={disabled}
        className={`relative w-12 h-7 rounded-full transition ${value ? 'bg-emerald-500' : 'bg-gray-300'} disabled:opacity-50 flex-shrink-0`}
      >
        <span className={`absolute top-0.5 left-0.5 w-6 h-6 bg-background rounded-full shadow transition-transform ${value ? 'translate-x-5' : ''}`} />
      </button>
    </div>
  );
}

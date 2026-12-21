import { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../api/adminApi.js';
import Spinner from '../../components/shared/Spinner.jsx';

const DEFAULTS = { backend: 'local', provider: 'custom', endpoint: '', bucket: '', region: '', accessKeyId: '', secretKey: '', forcePathStyle: false };

export default function AdminStorage() {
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
      const st = { ...DEFAULTS, ...(data.storage || {}) };
      setDraft(JSON.parse(JSON.stringify(st)));
      baselineRef.current = JSON.parse(JSON.stringify(st));
    } catch (err) {
      setError(err?.response?.data?.message || t('adminStorage.failedLoad'));
    } finally { setLoading(false); }
  };
  useEffect(() => { load(); }, []);

  const dirty = draft && baselineRef.current && JSON.stringify(draft) !== JSON.stringify(baselineRef.current);
  const setField = (patch) => setDraft((d) => ({ ...d, ...patch }));

  const handleSave = async () => {
    if (!draft) return;
    setSaving(true); setError(null); setSuccess(null);
    try {
      const st = { ...draft };
      if (!st.secretKey) delete st.secretKey;
      delete st.secretKeySet;
      const res = await adminApi.updateSettings({ storage: st });
      const data = res?.data?.settings || res?.data || res;
      const saved = { ...DEFAULTS, ...(data.storage || {}) };
      setDraft(JSON.parse(JSON.stringify(saved)));
      baselineRef.current = JSON.parse(JSON.stringify(saved));
      setSuccess(t('adminStorage.saved'));
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      setError(err?.response?.data?.message || t('adminStorage.saveFailed'));
    } finally { setSaving(false); }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (!draft) return null;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">{t('adminStorage.title')}</h1>
          <p className="text-sm text-theme-muted">{t('adminStorage.subtitle')}</p>
        </div>
        <div className="flex items-center gap-2">
          {dirty && (
            <button onClick={() => { setDraft(JSON.parse(JSON.stringify(baselineRef.current))); setError(null); }} className="px-4 py-2 text-xs font-semibold text-theme-muted hover:text-theme-text">{t('adminStorage.reset')}</button>
          )}
          <button onClick={handleSave} disabled={!dirty || saving} className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-40">
            {saving ? t('adminStorage.saving') : t('adminStorage.save')}
          </button>
        </div>
      </div>
      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}
      {success && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-700">{success}</div>}

      <div className="bg-background rounded-2xl border border-theme-border p-6 space-y-4">
        <p className="text-[11px] text-theme-muted">{t('adminStorage.note')}</p>
        <div>
          <label className="block text-xs font-semibold text-theme-muted mb-2">{t('adminStorage.backend')}</label>
          <div className="flex gap-2">
            {['local', 's3'].map((b) => (
              <button key={b} type="button" onClick={() => setField({ backend: b })} className={`px-4 py-2 rounded-lg text-sm font-semibold border ${draft.backend === b ? 'border-secondary bg-secondary/10 text-theme-text' : 'border-theme-border text-theme-muted hover:bg-background-alt'}`}>
                {b.toUpperCase()}
              </button>
            ))}
          </div>
        </div>
        {draft.backend === 's3' && (
          <>
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminStorage.provider')}</label>
              <select value={draft.provider} onChange={(e) => setField({ provider: e.target.value })} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none">
                <option value="aws">AWS S3</option>
                <option value="r2">Cloudflare R2</option>
                <option value="minio">MinIO</option>
                <option value="backblaze">Backblaze B2</option>
                <option value="custom">Custom</option>
              </select>
            </div>
            <Field label={t('adminStorage.endpoint')} value={draft.endpoint} onChange={(v) => setField({ endpoint: v })} placeholder="https://..." />
            <div className="grid grid-cols-2 gap-4">
              <Field label={t('adminStorage.bucket')} value={draft.bucket} onChange={(v) => setField({ bucket: v })} />
              <Field label={t('adminStorage.region')} value={draft.region} onChange={(v) => setField({ region: v })} placeholder="us-east-1 / auto" />
            </div>
            <Field label={t('adminStorage.accessKeyId')} value={draft.accessKeyId} onChange={(v) => setField({ accessKeyId: v })} />
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">
                {t('adminStorage.secretKey')} {draft.secretKeySet && <span className="text-[10px] text-emerald-600 ml-1">({t('adminStorage.secretSet')})</span>}
              </label>
              <input type="password" value={draft.secretKey || ''} onChange={(e) => setField({ secretKey: e.target.value })} placeholder={draft.secretKeySet ? t('adminStorage.secretKeep') : ''} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
            </div>
            <label className="flex items-center gap-2 text-sm">
              <input type="checkbox" checked={!!draft.forcePathStyle} onChange={(e) => setField({ forcePathStyle: e.target.checked })} />
              {t('adminStorage.forcePathStyle')}
            </label>
          </>
        )}
      </div>
    </div>
  );
}

function Field({ label, value, onChange, placeholder }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-theme-muted mb-1.5">{label}</label>
      <input value={value || ''} onChange={(e) => onChange(e.target.value)} placeholder={placeholder} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
    </div>
  );
}

import { useEffect, useState } from 'react';
import { adminApi } from '../../api/adminApi.js';
import Spinner from '../../components/shared/Spinner.jsx';

export default function AdminSettings() {
  const [settings, setSettings] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const res = await adminApi.getSettings();
      setSettings(res?.data || res);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const update = async (patch) => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await adminApi.updateSettings(patch);
      setSettings(res?.data || res);
      setSuccess('Saved');
      setTimeout(() => setSuccess(null), 2000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (!settings) return <div className="text-center py-20 text-sm text-theme-muted">No settings</div>;

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-theme-text mb-1">Platform Settings</h1>
        <p className="text-sm text-theme-muted">Global flags and configuration</p>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}
      {success && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-700">{success}</div>}

      <div className="bg-background rounded-2xl border border-theme-border divide-y divide-gray-100">
        <Toggle
          label="🎁 Free Mode"
          description="When ON, all tenants get every app without subscribing. When OFF, tenants must start a trial or subscribe."
          value={settings.freeMode}
          onChange={(v) => update({ freeMode: v })}
          disabled={saving}
        />
        <Toggle
          label="💳 Subscriptions Enabled"
          description="Master switch for the subscription system. Turn OFF to hide pricing and disable new subscriptions."
          value={settings.subscriptionsEnabled}
          onChange={(v) => update({ subscriptionsEnabled: v })}
          disabled={saving}
        />
        <Toggle
          label="🚪 Signup Open"
          description="Allow new users to sign up."
          value={settings.signupOpen}
          onChange={(v) => update({ signupOpen: v })}
          disabled={saving}
        />
        <Toggle
          label="🚧 Maintenance Mode"
          description="Show maintenance banner to all users."
          value={settings.maintenanceMode}
          onChange={(v) => update({ maintenanceMode: v })}
          disabled={saving}
        />

        <div className="p-6">
          <label className="block text-sm font-semibold text-theme-text mb-1">⏱️ Trial Days</label>
          <p className="text-xs text-theme-muted mb-3">Free trial length for new users.</p>
          <input
            type="number"
            min="0"
            max="90"
            value={settings.trialDays || 14}
            onChange={(e) => setSettings({ ...settings, trialDays: Number(e.target.value) })}
            onBlur={(e) => update({ trialDays: Number(e.target.value) })}
            disabled={saving}
            className="w-32 px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
          />
        </div>

        <div className="p-6">
          <label className="block text-sm font-semibold text-theme-text mb-1">📢 Announcement</label>
          <p className="text-xs text-theme-muted mb-3">Show a banner across the platform.</p>
          <input
            type="text"
            placeholder="Message (empty = hidden)"
            value={settings.announcement?.message || ''}
            onChange={(e) => setSettings({
              ...settings,
              announcement: { ...settings.announcement, message: e.target.value, enabled: !!e.target.value },
            })}
            onBlur={(e) => update({ announcement: { message: e.target.value, enabled: !!e.target.value } })}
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

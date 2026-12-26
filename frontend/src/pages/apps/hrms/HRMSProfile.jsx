import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "./i18n";
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';
import { hrmsAuthApi } from '../../../api/apps/hrmsAuthApi.js';
import { Save, Lock } from 'lucide-react';

const LOCALES = [
  { code: 'en', label: 'English' },
  { code: 'hi', label: 'हिंदी' },
  { code: 'zh', label: '中文' },
  { code: 'ja', label: '日本語' },
];

export default function HRMSProfile() {
  const { t, i18n } = useTranslation(undefined, { i18n: hrmsI18n });
  const { user, updateUser } = useHrmsAuth();

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    designation: user?.designation || '',
    locale: user?.locale || i18n.language?.split('-')[0] || 'en',
  });
  const [pw, setPw] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [saving, setSaving] = useState(false);
  const [pwSaving, setPwSaving] = useState(false);
  const [msg, setMsg] = useState(null);
  const [pwMsg, setPwMsg] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const saveProfile = async (e) => {
    e.preventDefault();
    setSaving(true);
    setMsg(null);
    try {
      const res = await hrmsAuthApi.updateMe(form);
      const data = res?.data || res;
      if (data?.user && updateUser) updateUser(data.user);
      if (form.locale) i18n.changeLanguage(form.locale);
      setMsg({ ok: true, text: t('profile.saved', 'Profile updated') });
    } catch (err) {
      setMsg({ ok: false, text: err?.response?.data?.message || err.message });
    }
    setSaving(false);
  };

  const changePassword = async (e) => {
    e.preventDefault();
    if (pw.newPassword !== pw.confirm) {
      setPwMsg({ ok: false, text: t('profile.pwMismatch', 'Passwords do not match') });
      return;
    }
    setPwSaving(true);
    setPwMsg(null);
    try {
      await hrmsAuthApi.changePassword({
        currentPassword: pw.currentPassword,
        newPassword: pw.newPassword,
      });
      setPw({ currentPassword: '', newPassword: '', confirm: '' });
      setPwMsg({ ok: true, text: t('profile.pwChanged', 'Password changed') });
    } catch (err) {
      setPwMsg({ ok: false, text: err?.response?.data?.message || err.message });
    }
    setPwSaving(false);
  };

  return (
    <div className="max-w-3xl mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-theme-text">{t('profile.title', 'My Profile')}</h1>
        <p className="text-sm text-theme-muted">
          {t('profile.subtitle', 'Manage your personal information and password')}
        </p>
      </div>

      <form onSubmit={saveProfile} className="bg-background border border-theme-border rounded-2xl p-6 space-y-4">
        <div className="flex items-center gap-4">
          <div className="w-16 h-16 rounded-full bg-emerald-500 text-white flex items-center justify-center text-xl font-bold">
            {(form.name || user?.email || 'U').slice(0, 2).toUpperCase()}
          </div>
          <div>
            <div className="text-sm font-semibold text-theme-text">{user?.email}</div>
            <div className="text-xs text-theme-muted">{user?.role}</div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.name', 'Name')}
            </label>
            <input
              value={form.name}
              onChange={(e) => set('name', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.email', 'Email')}
            </label>
            <input
              value={user?.email || ''}
              disabled
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg bg-gray-50 text-theme-muted"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.phone', 'Phone')}
            </label>
            <input
              value={form.phone}
              onChange={(e) => set('phone', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.designation', 'Designation')}
            </label>
            <input
              value={form.designation}
              onChange={(e) => set('designation', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.language', 'Language')}
            </label>
            <select
              value={form.locale}
              onChange={(e) => set('locale', e.target.value)}
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg"
            >
              {LOCALES.map((l) => (
                <option key={l.code} value={l.code}>{l.label}</option>
              ))}
            </select>
          </div>
        </div>

        {msg && (
          <div className={`p-3 rounded-lg text-sm ${msg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {msg.text}
          </div>
        )}

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-4 py-2 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
        >
          <Save className="w-4 h-4" />
          {saving ? t('common.saving', 'Saving...') : t('common.save', 'Save')}
        </button>
      </form>

      <form onSubmit={changePassword} className="bg-background border border-theme-border rounded-2xl p-6 space-y-4">
        <h2 className="text-lg font-semibold text-theme-text flex items-center gap-2">
          <Lock className="w-5 h-5" /> {t('profile.changePassword', 'Change Password')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.currentPassword', 'Current password')}
            </label>
            <input
              type="password"
              value={pw.currentPassword}
              onChange={(e) => setPw((p) => ({ ...p, currentPassword: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg"
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.newPassword', 'New password')}
            </label>
            <input
              type="password"
              value={pw.newPassword}
              onChange={(e) => setPw((p) => ({ ...p, newPassword: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg"
              minLength={8}
              required
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1">
              {t('profile.confirmPassword', 'Confirm new password')}
            </label>
            <input
              type="password"
              value={pw.confirm}
              onChange={(e) => setPw((p) => ({ ...p, confirm: e.target.value }))}
              className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg"
              minLength={8}
              required
            />
          </div>
        </div>
        {pwMsg && (
          <div className={`p-3 rounded-lg text-sm ${pwMsg.ok ? 'bg-emerald-50 text-emerald-700' : 'bg-red-50 text-red-600'}`}>
            {pwMsg.text}
          </div>
        )}
        <button
          type="submit"
          disabled={pwSaving}
          className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
        >
          {pwSaving ? '...' : t('profile.updatePassword', 'Update password')}
        </button>
      </form>
    </div>
  );
}

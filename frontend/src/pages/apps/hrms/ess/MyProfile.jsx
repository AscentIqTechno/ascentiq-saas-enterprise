import { useTranslation } from "react-i18next";
import { useEffect, useState } from 'react';
import hrmsI18n from "../i18n";
import { User, Mail, Phone, Briefcase, Lock, Eye, EyeOff, Check, AlertCircle, ShieldCheck } from 'lucide-react';
import { hrmsApi } from '../../../../api/apps/hrmsApi.js';
import { useHrmsAuth } from '../../../../context/HrmsAuthContext.jsx';
import Spinner from '../../../../components/shared/Spinner.jsx';

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

export default function MyProfile() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const { user, tenant, updateUser } = useHrmsAuth();

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [me, setMe] = useState(null);

  const [profileForm, setProfileForm] = useState({ name: '', phone: '', designation: '' });
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileOk, setProfileOk] = useState(false);
  const [profileErr, setProfileErr] = useState(null);

  const [pwForm, setPwForm] = useState({ currentPassword: '', newPassword: '', confirm: '' });
  const [showPw, setShowPw] = useState(false);
  const [savingPw, setSavingPw] = useState(false);
  const [pwOk, setPwOk] = useState(false);
  const [pwErr, setPwErr] = useState(null);

  useEffect(() => {
    hrmsApi.getMe()
      .then((res) => {
        const u = res?.user || res?.data?.user || null;
        setMe(u);
        if (u) {
          setProfileForm({
            name: u.name || '',
            phone: u.phone || '',
            designation: u.designation || '',
          });
        }
      })
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load profile'))
      .finally(() => setLoading(false));
  }, []);

  const saveProfile = async (e) => {
    e.preventDefault();
    setSavingProfile(true);
    setProfileErr(null);
    setProfileOk(false);
    try {
      const payload = {};
      if (profileForm.name) payload.name = profileForm.name.trim();
      if (profileForm.phone !== undefined) payload.phone = profileForm.phone;
      if (profileForm.designation !== undefined) payload.designation = profileForm.designation;
      const res = await hrmsApi.updateMe(payload);
      const u = res?.user || res?.data?.user;
      if (u) {
        setMe(u);
        updateUser?.({ name: u.name, phone: u.phone, designation: u.designation });
      }
      setProfileOk(true);
      setTimeout(() => setProfileOk(false), 2500);
    } catch (err) {
      setProfileErr(err?.response?.data?.message || 'Failed to update profile');
    } finally {
      setSavingProfile(false);
    }
  };

  const changePassword = async (e) => {
    e.preventDefault();
    setPwErr(null);
    setPwOk(false);

    if (!pwForm.currentPassword || !pwForm.newPassword) {
      setPwErr('Both current and new password are required');
      return;
    }
    if (pwForm.newPassword.length < 8) {
      setPwErr('New password must be at least 8 characters');
      return;
    }
    if (pwForm.newPassword !== pwForm.confirm) {
      setPwErr('Passwords do not match');
      return;
    }

    setSavingPw(true);
    try {
      await hrmsApi.changePassword({
        currentPassword: pwForm.currentPassword,
        newPassword: pwForm.newPassword,
      });
      setPwOk(true);
      setPwForm({ currentPassword: '', newPassword: '', confirm: '' });
      setTimeout(() => setPwOk(false), 4000);
    } catch (err) {
      setPwErr(err?.response?.data?.message || 'Failed to change password');
    } finally {
      setSavingPw(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (error) {
    return (
      <div className="max-w-2xl mx-auto p-6 bg-background rounded-2xl border border-theme-border p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <p className="text-sm text-theme-muted">{error}</p>
      </div>
    );
  }

  const initials = (me?.name || user?.name || '')
    .split(' ').map((s) => s[0]).filter(Boolean).slice(0, 2).join('').toUpperCase() || 'U';

  return (
    <div className="max-w-3xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-theme-text">{t("profile.title")}</h1>
        <p className="text-xs text-theme-muted mt-0.5">{t("profile.subtitle")}</p>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border p-6">
        <div className="flex items-center gap-4 mb-6">
          <div className="w-16 h-16 rounded-full bg-blue-500 flex items-center justify-center overflow-hidden flex-shrink-0">
            {me?.avatar ? (
              <img src={me.avatar} alt="" className="w-full h-full object-cover" />
            ) : (
              <span className="text-white text-xl font-bold">{initials}</span>
            )}
          </div>
          <div className="min-w-0">
            <div className="text-lg font-bold text-theme-text truncate">{me?.name || user?.name}</div>
            <div className="text-sm text-theme-muted truncate">{me?.email || user?.email}</div>
            <div className="mt-1 flex items-center gap-2">
              <span className="inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase tracking-wide bg-blue-50 text-blue-700 border border-blue-100">
                {(me?.role || user?.role || '').replace('hrms_', '').replace('_', ' ')}
              </span>
              {tenant?.name && <span className="text-[11px] text-theme-muted">{tenant.name}</span>}
            </div>
          </div>
        </div>

        <form onSubmit={saveProfile} className="space-y-4 pt-5 border-t border-theme-border">
          <h2 className="text-sm font-semibold text-theme-text flex items-center gap-2">
            <User className="w-4 h-4 text-theme-muted" /> Profile details
          </h2>

          {profileErr && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{profileErr}</span>
            </div>
          )}
          {profileOk && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-start gap-2">
              <Check className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{t("profile.updated")}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <label className="block md:col-span-2">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">{t("profile.fullName")}</span>
              <input value={profileForm.name} onChange={(e) => setProfileForm((f) => ({ ...f, name: e.target.value }))} className={INPUT} />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5 flex items-center gap-1"><Mail className="w-3 h-3" />{t("profile.email")}</span>
              <input value={me?.email || ''} disabled className={`${INPUT} opacity-60 cursor-not-allowed`} />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5 flex items-center gap-1"><Phone className="w-3 h-3" />{t("profile.phone")}</span>
              <input value={profileForm.phone} onChange={(e) => setProfileForm((f) => ({ ...f, phone: e.target.value }))} className={INPUT} />
            </label>
            <label className="block md:col-span-2">
              <span className="block text-xs font-semibold text-theme-text mb-1.5 flex items-center gap-1"><Briefcase className="w-3 h-3" />{t("profile.designation")}</span>
              <input value={profileForm.designation} onChange={(e) => setProfileForm((f) => ({ ...f, designation: e.target.value }))} className={INPUT} />
            </label>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingProfile} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
              {savingProfile ? t("profile.saving") : t("profile.save")}
            </button>
          </div>
        </form>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border p-6">
        <form onSubmit={changePassword} className="space-y-4">
          <h2 className="text-sm font-semibold text-theme-text flex items-center gap-2">
            <Lock className="w-4 h-4 text-theme-muted" /> Change password
          </h2>
          <p className="text-xs text-theme-muted -mt-2">
            If HR gave you a temporary password, set your own here.
          </p>

          {pwErr && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{pwErr}</span>
            </div>
          )}
          {pwOk && (
            <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-sm text-emerald-700 flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{t("profile.passwordChanged")}</span>
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">{t("profile.currentPassword")}</span>
              <div className="relative">
                <input
                  type={showPw ? 'text' : 'password'}
                  value={pwForm.currentPassword}
                  onChange={(e) => setPwForm((f) => ({ ...f, currentPassword: e.target.value }))}
                  className={`${INPUT} pr-10`}
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPw((s) => !s)}
                  className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-theme-muted hover:text-theme-text"
                  tabIndex={-1}
                >
                  {showPw ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">{t("profile.newPassword")}</span>
              <input
                type={showPw ? 'text' : 'password'}
                value={pwForm.newPassword}
                onChange={(e) => setPwForm((f) => ({ ...f, newPassword: e.target.value }))}
                className={INPUT}
                autoComplete="new-password"
              />
            </label>
            <label className="block">
              <span className="block text-xs font-semibold text-theme-text mb-1.5">{t("profile.confirmPassword")}</span>
              <input
                type={showPw ? 'text' : 'password'}
                value={pwForm.confirm}
                onChange={(e) => setPwForm((f) => ({ ...f, confirm: e.target.value }))}
                className={INPUT}
                autoComplete="new-password"
              />
            </label>
          </div>

          <div className="flex justify-end">
            <button type="submit" disabled={savingPw} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
              {savingPw ? t("profile.changing") : t("profile.changePassword")}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

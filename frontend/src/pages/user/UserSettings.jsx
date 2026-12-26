import { useState, useEffect } from "react";
import { tenantApi } from '../../api/tenantApi.js';
import api from '../../api/client.js';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { User, Building2, Shield, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTenant } from '../../hooks/useTenant.js';
import { authApi } from '../../api/authApi.js';
import AvatarUpload from '../../components/shared/AvatarUpload.jsx';
import DatabaseCard from './DatabaseCard.jsx';
import WorkspaceDetailsCard from './settings/WorkspaceDetailsCard.jsx';
import SftpCard from './settings/SftpCard.jsx';
import StorageCard from './settings/StorageCard.jsx';
import SmtpCard from './settings/SmtpCard.jsx';



function WorkspaceNotificationSection() {
  const { t } = useTranslation();
  const [apps, setApps] = useState([]);
  const [title, setTitle] = useState("");
  const [body, setBody] = useState("");
  const [targetApps, setTargetApps] = useState(["all"]);
  const [sending, setSending] = useState(false);
  const [msg, setMsg] = useState(null);

  useEffect(() => { (async () => { try { const res = await tenantApi.listActiveApps();
        const d = res?.data?.data || res?.data || res || [];
        const list = Array.isArray(d) ? d : (Array.isArray(d.apps) ? d.apps : (Array.isArray(d.items) ? d.items : []));
        setApps(list.map((a) => (typeof a === "string" ? a : a.appSlug || a.slug || a.key || a.id)).filter(Boolean));
      } catch (e) {}
    })();
  }, []);
  
  const toggleApp = (slug) => { if (slug === "all") return setTargetApps(["all"]); const next = targetApps.includes("all") ? [slug] : targetApps.includes(slug) ? targetApps.filter((s) => s !== slug) : [...targetApps, slug]; setTargetApps(next.length ? next : ["all"]); };
  const send = async () => { setSending(true); setMsg(null); try { await api.post("/notifications/send", { title, body, targetApps }); setMsg({ ok: true, text: t("workspaceNotify.sent") }); setTitle(""); setBody(""); setTargetApps(["all"]); } catch(e) { setMsg({ ok: false, text: e?.response?.data?.message || t("workspaceNotify.failed") }); } finally { setSending(false); } };
  return (<div className="bg-background rounded-2xl border border-theme-border p-6 space-y-4 mt-6">
    <div><h3 className="text-base font-bold text-theme-text">{t("workspaceNotify.title")}</h3><p className="text-xs text-theme-muted mt-0.5">{t("workspaceNotify.subtitle")}</p></div>
    <div><label className="block text-xs font-semibold text-theme-text mb-1.5">{t("workspaceNotify.targetApps")}</label><div className="flex flex-wrap gap-2"><button type="button" onClick={() => toggleApp("all")} className={`px-3 py-1.5 text-xs rounded-full border ${targetApps.includes("all") ? "bg-blue-500 text-white border-blue-500" : "bg-background text-theme-muted border-theme-border"}`}>{t("workspaceNotify.allApps")}</button>{apps.map((slug) => (<button key={slug} type="button" onClick={() => toggleApp(slug)} className={`px-3 py-1.5 text-xs rounded-full border ${targetApps.includes(slug) ? "bg-blue-500 text-white border-blue-500" : "bg-background text-theme-muted border-theme-border"}`}>{slug}</button>))}</div></div>
    <div><label className="block text-xs font-semibold text-theme-text mb-1.5">{t("workspaceNotify.titleLabel")}</label><input value={title} onChange={(e) => setTitle(e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm" placeholder={t("workspaceNotify.titlePlaceholder")} /></div>
    <div><label className="block text-xs font-semibold text-theme-text mb-1.5">{t("workspaceNotify.messageLabel")}</label><textarea rows={3} value={body} onChange={(e) => setBody(e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm" placeholder={t("workspaceNotify.messagePlaceholder")} /></div>
    {msg && <div className={`text-sm ${msg.ok ? "text-emerald-600" : "text-red-600"}`}>{msg.text}</div>}
    <button type="button" disabled={sending || !title} onClick={send} className="px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg disabled:opacity-50">{sending ? t("workspaceNotify.sending") : t("workspaceNotify.send")}</button>
  </div>);
}

export default function UserSettings() {
  const { t } = useTranslation();
  const { user, updateUser, logout } = useAuth();
  const { tenant: currentTenant } = useTenant();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');

  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    timezone: user?.timezone || 'Asia/Kolkata',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  const [pwdForm, setPwdForm] = useState({
    oldPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [savingPwd, setSavingPwd] = useState(false);

  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));
  const setPwd = (k, v) => setPwdForm((f) => ({ ...f, [k]: v }));

  const flash = (msg, isError = false) => {
    if (isError) setError(msg);
    else setSuccess(msg);
    setTimeout(() => { setError(null); setSuccess(null); }, 3000);
  };

  const handleSaveProfile = async () => {
    setSavingProfile(true);
    try {
      const res = await authApi.updateProfile({
        name: form.name,
        phone: form.phone,
        timezone: form.timezone,
      });
      const updatedUser = res?.data?.user || res?.user;
      if (updatedUser) updateUser?.(updatedUser);
      flash(t('settings.profileUpdated'));
    } catch (err) {
      flash(err?.response?.data?.message || t('settings.saveFailed'), true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      flash(t('settings.passwordsDontMatch'), true);
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      flash(t('settings.passwordMin'), true);
      return;
    }
    setSavingPwd(true);
    try {
      await authApi.changePassword({
        oldPassword: pwdForm.oldPassword,
        newPassword: pwdForm.newPassword,
      });
      setPwdForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      flash(t('settings.passwordChanged'));
    } catch (err) {
      flash(err?.response?.data?.message || t('settings.passwordFailed'), true);
    } finally {
      setSavingPwd(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm(t('settings.deleteConfirm'))) return;
    setDeleting(true);
    try {
      await authApi.deleteAccount();
      await logout?.();
      navigate('/');
    } catch (err) {
      flash(err?.response?.data?.message || t('settings.deleteFailed'), true);
      setDeleting(false);
    }
  };

  const TABS = [
    { id: 'profile', label: t('settings.profile'), icon: User },
    { id: 'workspace', label: t('settings.workspace'), icon: Building2 },
    { id: 'security', label: t('settings.security'), icon: Shield },
    { id: 'danger', label: t('settings.dangerZone'), icon: AlertTriangle },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-theme-text mb-1">{t('settings.title')}</h1>
        <p className="text-sm text-theme-muted">{t('settings.subtitle')}</p>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}
      {success && (
        <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">
          {success}
        </div>
      )}

      <div className="border-b border-theme-border">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                  isActive
                    ? 'border-secondary text-theme-text'
                    : 'border-transparent text-theme-muted hover:text-theme-text'
                }`}
              >
                <Icon className="w-4 h-4" />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">

        {activeTab === 'profile' && (
          <>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-theme-text mb-3">{t('settings.profilePicture')}</label>
                <AvatarUpload
                  currentAvatar={user?.avatar}
                  name={user?.name}
                  onUpdated={(url) => updateUser?.({ avatar: url })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-text mb-1.5">{t('settings.fullName')}</label>
                <input
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-text mb-1.5">
                  {t('settings.email')}
                  <span className="ml-2 text-xs font-normal text-theme-muted">{t('settings.readOnly')}</span>
                </label>
                <input
                  value={user?.email || ''}
                  disabled
                  className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm bg-background-alt text-theme-muted cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">{t('settings.phone')}</label>
                  <input
                    value={form.phone || ''}
                    onChange={(e) => set('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">{t('settings.timezone')}</label>
                  <select
                    value={form.timezone}
                    onChange={(e) => set('timezone', e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                  >
                    <option value="Asia/Kolkata">Asia/Kolkata (IST)</option>
                    <option value="UTC">UTC</option>
                    <option value="America/New_York">America/New_York</option>
                    <option value="Europe/London">Europe/London</option>
                    <option value="Asia/Dubai">Asia/Dubai</option>
                  </select>
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-background-alt/50 border-t border-theme-border flex justify-end">
              <button
                onClick={handleSaveProfile}
                disabled={savingProfile}
                className="px-6 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
              >
                {savingProfile ? t('settings.saving') : t('settings.saveChanges')}
              </button>
            </div>
          </>
        )}

        {activeTab === 'workspace' && (
          <>
            <div className="p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-2xl font-bold text-white">
                {(currentTenant?.name || 'W').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-theme-text mb-0.5">
                  {currentTenant?.name || t('settings.myWorkspace')}
                </h3>
                <p className="text-xs text-theme-muted">{currentTenant?.slug || 'workspace'}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-theme-border space-y-4">
              <WorkspaceDetailsCard />
              <DatabaseCard />
              <StorageCard />
              <SmtpCard />
            </div>
          </div>
            <div className="px-6 pb-6">
              <WorkspaceNotificationSection />
            </div>
          </>
        )}

        {activeTab === 'security' && (
          <>
            <div className="p-6 space-y-5">
              <h3 className="text-sm font-semibold text-theme-text">{t('settings.changePassword')}</h3>

              <div>
                <label className="block text-sm font-medium text-theme-text mb-1.5">{t('settings.currentPassword')}</label>
                <input
                  type="password"
                  value={pwdForm.oldPassword}
                  onChange={(e) => setPwd('oldPassword', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">{t('settings.newPassword')}</label>
                  <input
                    type="password"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwd('newPassword', e.target.value)}
                    placeholder={t('settings.newPasswordPlaceholder')}
                    className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">{t('settings.confirmPassword')}</label>
                  <input
                    type="password"
                    value={pwdForm.confirmPassword}
                    onChange={(e) => setPwd('confirmPassword', e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="px-6 py-4 bg-background-alt/50 border-t border-theme-border flex justify-end">
              <button
                onClick={handleChangePassword}
                disabled={savingPwd || !pwdForm.oldPassword || !pwdForm.newPassword}
                className="px-6 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
              >
                {savingPwd ? t('settings.updating') : t('settings.updatePassword')}
              </button>
            </div>
          </>
        )}

        {activeTab === 'danger' && (
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-theme-text mb-1">{t('settings.deleteAccount')}</h3>
                <p className="text-xs text-theme-muted mb-4">
                  {t('settings.deleteDesc')}
                </p>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
                >
                  {deleting ? t('settings.deleting') : t('settings.deleteMyAccount')}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

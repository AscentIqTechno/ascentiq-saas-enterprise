import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { User, Building2, Shield, AlertTriangle } from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTenant } from '../../hooks/useTenant.js';
import { authApi } from '../../api/authApi.js';
import AvatarUpload from '../../components/shared/AvatarUpload.jsx';

export default function UserSettings() {
  const { user, updateUser, logout } = useAuth();
  const { currentTenant } = useTenant();
  const navigate = useNavigate();

  const [activeTab, setActiveTab] = useState('profile');

  // Profile form
  const [form, setForm] = useState({
    name: user?.name || '',
    phone: user?.phone || '',
    timezone: user?.timezone || 'Asia/Kolkata',
  });
  const [savingProfile, setSavingProfile] = useState(false);

  // Password form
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
      flash('Profile updated successfully');
    } catch (err) {
      flash(err?.response?.data?.message || 'Save failed', true);
    } finally {
      setSavingProfile(false);
    }
  };

  const handleChangePassword = async () => {
    if (pwdForm.newPassword !== pwdForm.confirmPassword) {
      flash('Passwords do not match', true);
      return;
    }
    if (pwdForm.newPassword.length < 8) {
      flash('Password must be at least 8 characters', true);
      return;
    }
    setSavingPwd(true);
    try {
      await authApi.changePassword({
        oldPassword: pwdForm.oldPassword,
        newPassword: pwdForm.newPassword,
      });
      setPwdForm({ oldPassword: '', newPassword: '', confirmPassword: '' });
      flash('Password changed successfully');
    } catch (err) {
      flash(err?.response?.data?.message || 'Password change failed', true);
    } finally {
      setSavingPwd(false);
    }
  };

  const handleDeleteAccount = async () => {
    if (!window.confirm('Delete your account? This cannot be undone.')) return;
    setDeleting(true);
    try {
      await authApi.deleteAccount();
      await logout?.();
      navigate('/');
    } catch (err) {
      flash(err?.response?.data?.message || 'Delete failed', true);
      setDeleting(false);
    }
  };

  const TABS = [
    { id: 'profile', label: 'Profile', icon: User },
    { id: 'workspace', label: 'Workspace', icon: Building2 },
    { id: 'security', label: 'Security', icon: Shield },
    { id: 'danger', label: 'Danger Zone', icon: AlertTriangle },
  ];

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-theme-text mb-1">Settings</h1>
        <p className="text-sm text-theme-muted">Manage your profile and preferences</p>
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

      {/* Tabs */}
      <div className="border-b border-theme-border">
        <div className="flex gap-1 overflow-x-auto">
          {TABS.map((t) => {
            const Icon = t.icon;
            const isActive = activeTab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setActiveTab(t.id)}
                className={`flex items-center gap-2 px-4 py-3 text-sm font-medium border-b-2 transition whitespace-nowrap ${
                  isActive
                    ? 'border-secondary text-theme-text'
                    : 'border-transparent text-theme-muted hover:text-theme-text'
                }`}
              >
                <Icon className="w-4 h-4" />
                {t.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab content */}
      <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">

        {/* ── PROFILE ── */}
        {activeTab === 'profile' && (
          <>
            <div className="p-6 space-y-6">
              <div>
                <label className="block text-sm font-medium text-theme-text mb-3">Profile Picture</label>
                <AvatarUpload
                  currentAvatar={user?.avatar}
                  name={user?.name}
                  onUpdated={(url) => updateUser?.({ avatar: url })}
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-text mb-1.5">Full Name</label>
                <input
                  value={form.name}
                  onChange={(e) => set('name', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-theme-text mb-1.5">
                  Email
                  <span className="ml-2 text-xs font-normal text-theme-muted">read only</span>
                </label>
                <input
                  value={user?.email || ''}
                  disabled
                  className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm bg-background-alt text-theme-muted cursor-not-allowed"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">Phone</label>
                  <input
                    value={form.phone || ''}
                    onChange={(e) => set('phone', e.target.value)}
                    placeholder="+91 98765 43210"
                    className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">Timezone</label>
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
                {savingProfile ? 'Saving…' : 'Save Changes'}
              </button>
            </div>
          </>
        )}

        {/* ── WORKSPACE ── */}
        {activeTab === 'workspace' && (
          <div className="p-6 space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-xl bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center text-2xl font-bold text-white">
                {(currentTenant?.name || 'W').charAt(0).toUpperCase()}
              </div>
              <div className="flex-1">
                <h3 className="text-base font-semibold text-theme-text mb-0.5">
                  {currentTenant?.name || 'My Workspace'}
                </h3>
                <p className="text-xs text-theme-muted">{currentTenant?.slug || 'workspace'}</p>
              </div>
            </div>

            <div className="pt-4 border-t border-theme-border">
              <p className="text-sm text-theme-muted">
                Workspace settings (rename, branding, logo) will be available soon.
              </p>
            </div>
          </div>
        )}

        {/* ── SECURITY ── */}
        {activeTab === 'security' && (
          <>
            <div className="p-6 space-y-5">
              <h3 className="text-sm font-semibold text-theme-text">Change Password</h3>

              <div>
                <label className="block text-sm font-medium text-theme-text mb-1.5">Current Password</label>
                <input
                  type="password"
                  value={pwdForm.oldPassword}
                  onChange={(e) => setPwd('oldPassword', e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">New Password</label>
                  <input
                    type="password"
                    value={pwdForm.newPassword}
                    onChange={(e) => setPwd('newPassword', e.target.value)}
                    placeholder="Min 8 characters"
                    className="w-full px-3.5 py-2.5 border border-theme-border rounded-lg text-sm focus:border-secondary focus:ring-2 focus:ring-primary/20 outline-none"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-theme-text mb-1.5">Confirm Password</label>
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
                {savingPwd ? 'Updating…' : 'Update Password'}
              </button>
            </div>
          </>
        )}

        {/* ── DANGER ── */}
        {activeTab === 'danger' && (
          <div className="p-6">
            <div className="flex items-start gap-4">
              <div className="w-10 h-10 rounded-lg bg-red-50 flex items-center justify-center flex-shrink-0">
                <AlertTriangle className="w-5 h-5 text-red-600" />
              </div>
              <div className="flex-1">
                <h3 className="text-sm font-semibold text-theme-text mb-1">Delete Account</h3>
                <p className="text-xs text-theme-muted mb-4">
                  Once deleted, you'll be logged out and your account will be soft-deleted. This action cannot be undone.
                </p>
                <button
                  onClick={handleDeleteAccount}
                  disabled={deleting}
                  className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg disabled:opacity-50"
                >
                  {deleting ? 'Deleting…' : 'Delete My Account'}
                </button>
              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

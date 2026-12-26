import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';
import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "./i18n";
import { Lock } from 'lucide-react';
import hrmsClient from '../../../api/apps/hrmsClient.js';

export default function HRMSResetPassword() {
  const { token, tenantSlug, appSlug = 'ascentiq-hrms' } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setMsg(null);
    if (password.length < 8) return setMsg({ err: true, text: t('auth.passwordTooShort', 'Password too short') });
    if (password !== confirm) return setMsg({ err: true, text: t('auth.passwordsDoNotMatch', 'Passwords do not match') });
    setBusy(true);
    try {
      await hrmsClient.post(`/apps/hrms/auth/reset-password/${token}`, { password, slug: tenantSlug });
      setMsg({ err: false, text: t('auth.passwordResetSuccess', 'Password reset successful') });
      setTimeout(() => navigate`/apps/${tenantSlug}/${appSlug}/login`, 1500);
    } catch (err) {
      setMsg({ err: true, text: err?.response?.data?.message || t('auth.passwordResetFailed', 'Reset failed') });
    } finally { setBusy(false); }
  };

  return (
    <HRMSAuthLayout>
    <div className="flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-[440px] bg-[#111513] border border-white/10 rounded-2xl p-8 shadow-2xl">
        <div className="w-12 h-12 mb-4 rounded-full bg-[#22C79A]/10 flex items-center justify-center">
          <Lock className="w-6 h-6 text-[#22C79A]" />
        </div>
        <h1 className="text-2xl font-bold text-white mb-1">{t('auth.resetPasswordTitle', 'Reset password')}</h1>
        <p className="text-sm text-zinc-400 mb-6">{t('auth.resetPasswordSubtitle', 'Enter your new password')}</p>
        {msg && <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-sm border ${msg.err ? 'bg-red-50 border-red-100 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>{msg.text}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.newPassword', 'New password')}</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
              className="w-full px-4 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-zinc-500 rounded-lg outline-none focus:border-white/30" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.confirmPassword', 'Confirm password')}</label>
            <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••"
              className="w-full px-4 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-zinc-500 rounded-lg outline-none focus:border-white/30" />
          </div>
          <button type="submit" disabled={busy}
            className="w-full py-2.5 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
            style={{ backgroundImage: 'linear-gradient(135deg, #22C79A, #16a37a)' }}>
            {busy ? t('auth.resetting', 'Resetting…') : t('auth.resetPasswordSubmit', 'Reset password')}
          </button>
        </form>
        <p className="text-center text-sm text-zinc-400 mt-6">
          <Link to={`/apps/${tenantSlug}/${appSlug}/login`}
                className="hover:underline font-medium" style={{ color: '#22C79A' }}>
            {t('auth.backToLogin', 'Back to login')}
          </Link>
        </p>
      </div>
    </div>
    </HRMSAuthLayout>
  );
}

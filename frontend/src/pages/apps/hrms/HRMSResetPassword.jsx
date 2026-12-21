import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Lock, ArrowLeft } from 'lucide-react';
import api from '../../../api/client.js';
import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';

export default function HRMSResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (password.length < 8) return setMsg({ err: true, text: t('auth.passwordTooShort') });
    if (password !== confirm) return setMsg({ err: true, text: t('auth.passwordsDoNotMatch') });
    setLoading(true);
    try {
      await api.post(`/apps/hrms/auth/reset-password/${token}`, { password });
      setMsg({ err: false, text: t('auth.passwordResetSuccess') });
      setTimeout(() => navigate('/apps/hrms/login'), 1500);
    } catch (err) {
      setMsg({ err: true, text: err?.response?.data?.message || t('auth.passwordResetFailed') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <HRMSAuthLayout>
      <div className="w-full max-w-[440px] bg-[#121212] border border-white/10 rounded-2xl text-white p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mb-3">
            <Lock className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">{t('auth.resetPasswordTitle')}</h1>
          <p className="text-sm text-zinc-400">{t('auth.resetPasswordSubtitle')}</p>
        </div>

        {msg && (
          <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-sm border ${msg.err ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-[#4ade80]'}`}>
            {msg.text}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.newPassword')}</label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-3 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.confirmPassword')}</label>
            <input
              type="password"
              required
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
              placeholder="••••••••"
              className="w-full px-3.5 py-3 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#4ade80] hover:bg-[#38c172] text-zinc-950 text-sm font-semibold transition disabled:opacity-50"
          >
            {loading ? t('auth.resetting') : t('auth.resetPasswordSubmit')}
          </button>
        </form>

        <div className="text-center mt-4">
          <Link to="/apps/hrms/login" className="inline-flex items-center gap-1 text-sm text-[#4ade80] hover:underline">
            <ArrowLeft className="w-4 h-4" /> {t('auth.backToLogin')}
          </Link>
        </div>
      </div>
    </HRMSAuthLayout>
  );
}

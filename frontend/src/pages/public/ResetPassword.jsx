import { useState } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import api from '../../api/client.js';

export default function ResetPassword() {
  const { token } = useParams();
  const navigate = useNavigate();
  const { t } = useTranslation();
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    if (password.length < 8) return setMsg({ err: true, text: t('auth.passwordTooShort') });
    if (password !== confirm) return setMsg({ err: true, text: t('auth.passwordsDoNotMatch') });
    setBusy(true);
    try {
      await api.post('/auth/password/reset', { token, newPassword: password });
      setMsg({ err: false, text: t('auth.passwordResetSuccess') });
      setTimeout(() => navigate('/login'), 1500);
    } catch (err) {
      setMsg({ err: true, text: err?.response?.data?.message || t('auth.passwordResetFailed') });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-white flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-[440px] bg-[#121212] border border-white/10 rounded-2xl text-white p-8 shadow-2xl">
        <h1 className="text-2xl font-bold tracking-tight text-white">{t('auth.resetPasswordTitle')}</h1>
        <p className="text-sm text-zinc-400 mt-1 mb-6">{t('auth.resetPasswordSubtitle')}</p>

        {msg && (
          <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-sm border ${msg.err ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>
            {msg.text}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">{t('auth.newPassword')}</label>
            <input type="password" required value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••"
              className="w-full px-3.5 py-3 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C79A]" />
          </div>
          <div>
            <label className="block text-xs font-medium text-zinc-400 mb-1.5">{t('auth.confirmPassword')}</label>
            <input type="password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} placeholder="••••••••"
              className="w-full px-3.5 py-3 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-[#22C79A]" />
          </div>
          <button type="submit" disabled={busy}
            className="w-full py-3 rounded-lg bg-gradient-to-r from-[#22C79A] to-[#16a37a] hover:from-[#16a37a] hover:to-[#128a68] text-zinc-950 font-semibold text-sm transition-colors disabled:opacity-50">
            {busy ? t('auth.resetting') : t('auth.resetPasswordSubmit')}
          </button>
        </form>

        <p className="text-center text-sm text-zinc-400 mt-6">
          <Link to="/login" className="text-[#22C79A] hover:underline font-medium">{t('auth.backToLogin')}</Link>
        </p>
      </div>
    </div>
  );
}

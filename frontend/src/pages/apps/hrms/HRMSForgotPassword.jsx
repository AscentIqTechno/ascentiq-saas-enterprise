import { useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Mail, ArrowLeft } from 'lucide-react';
import api from '../../../api/client.js';
import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';

export default function HRMSForgotPassword() {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setMsg(null);
    setLoading(true);
    try {
      const { data } = await api.post('/apps/hrms/auth/forgot-password', { email });
      setMsg({ err: false, text: data?.message || t('auth.resetLinkSent') });
    } catch (err) {
      setMsg({ err: true, text: err?.response?.data?.message || t('auth.resetLinkFailed') });
    } finally {
      setLoading(false);
    }
  };

  return (
    <HRMSAuthLayout>
      <div className="w-full max-w-[440px] bg-[#121212] border border-white/10 rounded-2xl text-white p-8 shadow-2xl">
        <div className="flex flex-col items-center text-center mb-6">
          <div className="w-12 h-12 rounded-xl bg-emerald-500 flex items-center justify-center mb-3">
            <Mail className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-2xl font-bold text-white mb-1">{t('auth.forgotPasswordTitle')}</h1>
          <p className="text-sm text-zinc-400">{t('auth.forgotPasswordSubtitle')}</p>
        </div>

        {msg && (
          <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-sm border ${msg.err ? 'bg-red-500/10 border-red-500/30 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-[#4ade80]'}`}>
            {msg.text}
          </div>
        )}

        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.emailLabel')}</label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder={t('auth.emailPlaceholder')}
              className="w-full px-3.5 py-3 rounded-lg bg-white text-zinc-900 placeholder-zinc-400 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-400"
            />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3 rounded-lg bg-[#4ade80] hover:bg-[#38c172] text-zinc-950 text-sm font-semibold rounded-lg transition disabled:opacity-50"
          >
            {loading ? t('auth.sendingResetLink') : t('auth.sendResetLink')}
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

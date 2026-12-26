import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';
import { useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "./i18n";
import { Mail } from 'lucide-react';
import hrmsClient from '../../../api/apps/hrmsClient.js';

export default function HRMSForgotPassword() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const { tenantSlug, appSlug = 'ascentiq-hrms' } = useParams();
  const [email, setEmail] = useState('');
  const [msg, setMsg] = useState(null);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault(); setMsg(null); setBusy(true);
    try {
      await hrmsClient.post('/apps/hrms/auth/forgot-password', { email, slug: tenantSlug });
      setMsg({ err: false, text: t('auth.resetLinkSent', 'If this email exists, a reset link was sent') });
    } catch (err) {
      setMsg({ err: true, text: err?.response?.data?.message || t('auth.resetLinkFailed', 'Could not send reset link') });
    } finally { setBusy(false); }
  };

  const loginPath =`/apps/${tenantSlug}/${appSlug}/login`;

  return (
    <HRMSAuthLayout>
    <div className="flex items-center justify-center px-4 py-16">
      <div className="w-full max-w-[440px] bg-[#111513] border border-white/10 rounded-2xl p-8 shadow-2xl">
        <h1 className="text-2xl font-bold text-white mb-1">{t('auth.forgotPasswordTitle', 'Forgot password')}</h1>
        <p className="text-sm text-zinc-400 mb-6">{t('auth.forgotPasswordSubtitle', 'Enter your email to receive a reset link')}</p>
        {msg && <div className={`mb-4 px-3.5 py-2.5 rounded-lg text-sm border ${msg.err ? 'bg-red-50 border-red-100 text-red-400' : 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400'}`}>{msg.text}</div>}
        <form onSubmit={submit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.emailLabel', 'Email')}</label>
            <div className="relative">
              <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
              <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)}
                placeholder="you@company.com"
                className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-zinc-500 rounded-lg outline-none focus:border-white/30" />
            </div>
          </div>
          <button type="submit" disabled={busy}
            className="w-full py-2.5 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
            style={{ backgroundImage: 'linear-gradient(135deg, #22C79A, #16a37a)' }}>
            {busy ? t('auth.sendingResetLink', 'Sending…') : t('auth.sendResetLink', 'Send reset link')}
          </button>
        </form>
        <p className="text-center text-sm text-zinc-400 mt-6">
          <Link to={loginPath} className="hover:underline font-medium" style={{ color: '#22C79A' }}>{t('auth.backToLogin', 'Back to login')}</Link>
        </p>
      </div>
    </div>
    </HRMSAuthLayout>
  );
}

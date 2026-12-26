import { useState, useEffect } from 'react';
import { Link, useNavigate, useLocation, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "./i18n";
import { Users, Mail, Lock, AlertCircle } from 'lucide-react';
import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';

const DENIAL_MESSAGES = {
  WORKSPACE_NOT_FOUND: 'This workspace does not exist or the link is invalid.',
  WORKSPACE_DEACTIVATED: 'This workspace has been deactivated.',
  APP_NOT_FOUND: 'This app is not provisioned for your workspace.',
  APP_DISABLED: 'This app has been disabled by your workspace admin.',
  SUBSCRIPTION_EXPIRED: 'Your subscription has expired. Contact your workspace admin.',
};

export default function HRMSLogin() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const navigate = useNavigate();
  const location = useLocation();
  const { tenantSlug, appSlug = 'ascentiq-hrms' } = useParams();
  const { login } = useHrmsAuth();

  const [form, setForm] = useState({ email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [branding, setBranding] = useState(null);
  const [denied, setDenied] = useState(null);

  useEffect(() => {
    if (!tenantSlug) return;
    let cancelled = false;
    fetch(`/api/tenants/${tenantSlug}/apps/${appSlug}/branding`)
      .then(r => r.json().then(d => ({ ok: r.ok, d })))
      .then(({ d }) => {
        if (cancelled) return;
        if (!d?.allowed) setDenied({ reason: d?.reason || 'WORKSPACE_NOT_FOUND', workspace: d?.workspace });
        else if (d?.redirectedTo && d.redirectedTo !== tenantSlug) {
          navigate(`/apps/${d.redirectedTo}/${appSlug}/login`, { replace: true });
        } else setBranding(d.branding);
      })
      .catch(() => { if (!cancelled) setDenied({ reason: 'WORKSPACE_NOT_FOUND' }); });
    return () => { cancelled = true; };
  }, [tenantSlug, appSlug]);

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);
    if (!form.email || !form.password) { setError(t('auth.emailPasswordRequired', 'Email and password are required')); return; }
    setLoading(true);
    try {
      await login(form.email, form.password, tenantSlug);
      const from = location.state?.from?.pathname || `/apps/${tenantSlug}/${appSlug}/dashboard`;
      navigate(from, { replace: true });
    } catch (err) {
      setError(err?.response?.data?.message || err.message || t('auth.loginFailed', 'Login failed'));
    } finally { setLoading(false); }
  };

  if (denied) {
    return (
      <HRMSAuthLayout>
        <div className="max-w-md mx-auto py-16 px-6">
          <div className="bg-[#111513] rounded-2xl border border-white/10 p-8 text-center">
            <div className="w-12 h-12 mx-auto mb-4 rounded-full bg-amber-500/20 flex items-center justify-center">
              <AlertCircle className="w-6 h-6 text-amber-400" />
            </div>
            <h1 className="text-xl font-bold text-white mb-2">Access Unavailable</h1>
            {denied.workspace?.name && <p className="text-sm text-zinc-400 mb-1">{denied.workspace.name}</p>}
            <p className="text-sm text-zinc-400 mb-6">{DENIAL_MESSAGES[denied.reason] || 'This workspace is currently unavailable.'}</p>
            <p className="text-xs text-zinc-400">Code: {denied.reason}</p>
          </div>
        </div>
      </HRMSAuthLayout>
    );
  }

  const brandColor = branding?.primaryColor || '#22C79A';
  const logoUrl = branding?.logoUrl || null;
  const appName = branding?.appName || 'HRMS';
  const wsName = branding?.workspaceName || '';

  return (
    <HRMSAuthLayout>
      <div className="max-w-md mx-auto py-12 px-6">
        <div className="bg-[#111513] rounded-2xl border border-white/10 p-8 shadow-2xl">
          <div className="text-center mb-8">
            <div className="w-12 h-12 mx-auto mb-4 rounded-2xl flex items-center justify-center shadow-sm overflow-hidden"
                 style={{ backgroundColor: logoUrl ? 'transparent' : brandColor }}>
              {logoUrl ? <img src={logoUrl} alt={wsName} className="w-12 h-12 object-cover rounded-2xl" />
                       : <Users className="w-6 h-6 text-white" />}
            </div>
            <h1 className="text-2xl font-bold text-white mb-1">{t('auth.welcomeBack', 'Welcome back')}</h1>
            <p className="text-sm text-zinc-400">
              {wsName ? `${wsName} · ${appName}` : t('auth.loginSubtitle', `Log in to your ${appName}`)}
            </p>
          </div>

          {error && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2 text-sm text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /><span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.email')}</label>
              <div className="relative">
                <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input type="email" value={form.email} onChange={(e) => set('email', e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-zinc-500 rounded-lg outline-none focus:border-white/30"
                  placeholder="you@company.com" required />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('auth.password')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input type="password" value={form.password} onChange={(e) => set('password', e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-zinc-500 rounded-lg outline-none focus:border-white/30"
                  placeholder="••••••••" required />
              </div>
            </div>
            <button type="submit" disabled={loading}
              className="w-full py-2.5 text-white text-sm font-semibold rounded-lg transition disabled:opacity-50"
              style={{ backgroundImage: `linear-gradient(135deg, ${brandColor}, ${brandColor}cc)` }}>
              {loading ? '…' : t('auth.logIn', 'Log in')}
            </button>
          </form>

          <div className="text-right mt-3">
            <Link to={`/apps/${tenantSlug}/${appSlug}/forgot-password`}
                  className="text-xs hover:underline" style={{ color: brandColor }}>
              {t('auth.forgotPassword', 'Forgot password?')}
            </Link>
          </div>

          <p className="text-center text-xs text-zinc-400 mt-6">
            {wsName ? t('auth.managedBy', 'Managed by {{ws}}. Contact your workspace admin for access.', { ws: wsName }) : t('auth.contactAdmin', 'Contact your admin for access.')}
          </p>
        </div>
      </div>
    </HRMSAuthLayout>
  );
}

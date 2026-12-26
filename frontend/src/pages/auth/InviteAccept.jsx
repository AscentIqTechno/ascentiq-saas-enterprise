import { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Users, User, Mail, Lock, AlertCircle } from 'lucide-react';
import HRMSAuthLayout from '../../layouts/HRMSAuthLayout.jsx';
import api from '../../api/client.js';

export default function InviteAccept() {
  const { t } = useTranslation();
  const { token, tenantSlug, appSlug } = useParams();
  const nav = useNavigate();
  const [inv, setInv] = useState(null);
  const [branding, setBranding] = useState(null);
  const [name, setName] = useState('');
const [password, setPassword] = useState('');
  const [err, setErr] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    api.get(`/invitations/${token}`)
      .then((r) => setInv(r.data?.data || r.data))
      .catch((e) => setErr(e.response?.data?.message || 'Invalid invite'));
  }, [token]);

  useEffect(() => {
    if (!tenantSlug) return;
    fetch(`/api/tenants/${tenantSlug}/apps/${appSlug || 'ascentiq-hrms'}/branding`)
      .then(r => r.json())
      .then(d => {
        if (d?.redirectedTo && d.redirectedTo !== tenantSlug) {
          nav(`/apps/${d.redirectedTo}/${appSlug}/invite/${token}`, { replace: true });
          return;
        }
        if (d?.allowed) setBranding(d.branding);
      })
      .catch(() => {});
  }, [tenantSlug, appSlug, token, nav]);

  const accept = async () => {
    if (!password || password.length < 6) {
      setErr(`${t('invite.passwordLabel', 'Password')} must be at least 6 characters`);
      return;
    }
    setBusy(true);
    setErr('');
    try {
      const res = await api.post(`/invitations/${token}/accept`, { name, password });
      const data = res.data?.data || res.data;
      if (data?.accessToken) localStorage.setItem('accessToken', data.accessToken);
      const slug = tenantSlug || inv?.tenantSlug;
      const app = appSlug || (inv?.appSlugs || [])[0] || 'ascentiq-hrms';
      nav(slug ? `/apps/${slug}/${app}/login` : '/dashboard/apps');
    } catch (e) {
      setErr(e.response?.data?.message || 'Failed to accept invitation');
    } finally {
      setBusy(false);
    }
  };

  if (!inv) return (
    <HRMSAuthLayout>
      <div className="max-w-md mx-auto py-16 px-6 text-center text-sm text-zinc-400">{err || t('invite.loading', 'Loading invitation…')}</div>
    </HRMSAuthLayout>
  );

  const APP_LABELS = {
    'ascentiq-hrms': 'AscentIQ HRMS',
    'ascentiq-jira': 'AscentIQ Jira',
    'ascentiq-follow': 'AscentIQ Follow',
    'builder': 'E-commerce Builder',
  };
  const appNames = (inv.appSlugs || []).map(s => APP_LABELS[s] || s);

  const brandColor = branding?.primaryColor || '#22C79A';
  const logoUrl = branding?.logoUrl || null;
  const appName = branding?.appName || 'HRMS';
  const wsName = branding?.workspaceName || inv.orgName || '';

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
            <h1 className="text-2xl font-bold text-white mb-1">{t('invite.title', "You're invited")}</h1>
            <p className="text-sm text-zinc-400">
              {wsName ? `${wsName} · ${appName}` : 'Join your workspace'}
            </p>
          </div>

          <p className="text-sm text-zinc-300 mb-4 text-center">
            {inv.invitedBy ? <><strong className="text-white">{inv.invitedBy}</strong> {t('invite.invitedByText', 'invited you to join')} </> : t('invite.youAreInvited', 'You are invited to join ')}
            <strong className="text-white">{wsName || inv.orgName}</strong>
            {inv.role ? <> as <strong className="text-white">{inv.role}</strong></> : null}.
          </p>

          {appNames.length > 0 && (
            <div className="mb-5 p-3 rounded-xl bg-white/5 border border-white/10 text-sm">
              <div className="font-semibold text-white mb-1">{t('invite.accessTitle', "You'll get access to:")}</div>
              <ul className="list-disc pl-5 text-zinc-300 space-y-0.5">
                {appNames.map((n, i) => <li key={i}>{n}</li>)}
              </ul>
            </div>
          )}

          {err && (
            <div className="mb-5 p-3 rounded-xl bg-red-500/10 border border-red-500/30 flex items-start gap-2 text-sm text-red-400">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" /><span>{err}</span>
            </div>
          )}

          <div className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('invite.nameLabel', 'Your name')}</label>
              <div className="relative">
                <User className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input value={name} onChange={(e) => setName(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-zinc-500 rounded-lg outline-none focus:border-white/30"
                  placeholder={t('invite.nameLabel', 'Your name')} />
              </div>
            </div>
            <div>
              <label className="block text-xs font-semibold text-zinc-400 mb-1.5">{t('invite.passwordLabel', 'Password')}</label>
              <div className="relative">
                <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
                <input type="password" value={password} onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-4 py-2.5 text-sm bg-white/5 border border-white/10 text-white placeholder-zinc-500 rounded-lg outline-none focus:border-white/30"
                  placeholder={t('invite.passwordPlaceholder', 'Set a password (min 6 chars)')} />
              </div>
            </div>
          </div>

          <button
            onClick={accept}
            disabled={busy}
            className="mt-6 w-full py-2.5 rounded-lg text-sm font-semibold text-white disabled:opacity-50 hover:opacity-90 transition"
            style={{ backgroundColor: brandColor }}
          >
            {busy ? t('invite.joining', 'Joining…') : t('invite.joinButton', 'Join workspace')}
          </button>

          <p className="mt-6 text-center text-xs text-zinc-400">
            {wsName ? `${t('invite.managedBy', 'Managed by ')}${wsName}. ${t('invite.contactAdmin', 'Contact your workspace admin for access.')}` : t('invite.contactAdminShort', 'Contact your admin for access.')}
          </p>
        </div>
      </div>
    </HRMSAuthLayout>
  );
}

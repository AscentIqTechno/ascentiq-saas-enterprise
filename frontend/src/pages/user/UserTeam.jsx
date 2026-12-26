import { useEffect, useState } from 'react';
import { tenantApi } from '../../api/tenantApi.js';
import { useTranslation } from 'react-i18next';
import Spinner from '../../components/shared/Spinner.jsx';

export default function UserTeam() {
  const { t } = useTranslation();
  const [members, setMembers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteName, setInviteName] = useState('');
  const [inviting, setInviting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [inviteLink, setInviteLink] = useState('');
  const [copied, setCopied] = useState(false);
  const [apps, setApps] = useState([]);
  const [selectedApp, setSelectedApp] = useState('');
  const [pendingInvites, setPendingInvites] = useState([]);
  const [resetLinks, setResetLinks] = useState({});

  const load = () => {
    setLoading(true);
    Promise.all([
      tenantApi.listMembers().catch(() => ({ data: { members: [] } })),
      tenantApi.listInvitations().catch(() => ({ data: { invitations: [] } })),
    ])
      .then(([memRes, invRes]) => {
        setMembers(memRes?.data?.members || []);
        const pending = invRes?.data?.invitations || [];
        setPendingInvites(pending);
        if (inviteLink && !pending.some(inv => inviteLink.includes(inv.token))) {
          setInviteLink("");
        }
      })
      .catch(() => setMembers([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    tenantApi.listActiveApps().then(r => {
      const list = (r?.data?.apps || r?.apps || r || []);
      setApps(list.filter(a => a.status === 'active'));
    }).catch(() => {});
  }, []);

  const invite = async () => {
    if (!inviteEmail) return;
    setInviting(true);
    try {
      const res = await tenantApi.inviteMember({
        email: inviteEmail,
        name: inviteName.trim() || undefined,
        role: 'tenant_staff',
        appSlugs: selectedApp ? [selectedApp] : [],
      });
      const data = res?.data || res;
      setInviteLink(data?.inviteUrl || '');
      setInviteEmail('');
      setInviteName('');
      setSelectedApp('');
      setShowForm(false);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || t('team.inviteFailed'));
    }
    setInviting(false);
  };

  const toggleApp = (slug) => setSelectedApp(prev => prev === slug ? '' : slug);

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(inviteLink);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {}
  };

  const copyUrl = async (url) => {
    try {
      await navigator.clipboard.writeText(url);
      alert(t('team.linkCopied'));
    } catch {}
  };

  const revokeInvite = async (id) => {
    if (!confirm(t('team.revokeConfirm'))) return;
    try {
      await tenantApi.revokeInvitation(id);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || t('team.revokeFailed'));
    }
  };

  const resetPassword = async (userId) => {
    if (!confirm(t('team.resetConfirm'))) return;
    try {
      const res = await tenantApi.resetMemberPassword(userId);
      const data = res?.data || res;
      if (data?.resetUrl) {
        setResetLinks((prev) => ({ ...prev, [userId]: data.resetUrl }));
      }
    } catch (err) {
      alert(err?.response?.data?.message || t('team.resetFailed'));
    }
  };

  const toggleActive = async (userId, isActive) => {
    try {
      await tenantApi.toggleMemberActive(userId, isActive);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || t('team.toggleFailed'));
    }
  };

  const remove = async (userId) => {
    if (!confirm('Remove this member?')) return;
    try {
      await tenantApi.removeMember(userId);
      load();
    } catch (err) {
      alert(err?.response?.data?.message || t('team.removeFailed'));
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">{t('team.title')}</h1>
          <p className="text-sm text-theme-muted">{t('team.memberCount', { count: members.length })}</p>
        </div>
        <button
          onClick={() => setShowForm((s) => !s)}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition"
        >
          {t('team.inviteButton')}
        </button>
      </div>

      {inviteLink && (
        <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 space-y-2">
          <div className="text-sm font-semibold text-emerald-900">
            {t('team.inviteLinkReady')}
          </div>
          <div className="flex gap-2 items-center">
            <input
              readOnly
              value={inviteLink}
              className="flex-1 px-3 py-2 text-xs bg-white border border-emerald-200 rounded-lg font-mono"
            />
            <button
              onClick={copyLink}
              className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-semibold rounded-lg"
            >
              {copied ? '✓ ' + t('team.copy') : t('team.copy')}
            </button>
          </div>
          <div className="text-xs text-emerald-700">
            {t('team.inviteLinkHelp')}
          </div>
        </div>
      )}

      {showForm && (
        <div className="bg-background rounded-2xl border border-theme-border p-5 space-y-3">
          <input
            type="text"
            value={inviteName}
            onChange={(e) => setInviteName(e.target.value)}
            placeholder={t('team.nameOptional')}
            className="w-full px-3.5 py-2.5 text-sm border border-theme-border rounded-xl outline-none focus:border-emerald-500"
          />
          <input
            type="email"
            value={inviteEmail}
            onChange={(e) => setInviteEmail(e.target.value)}
            placeholder={t('team.emailPlaceholder')}
            className="w-full px-3.5 py-2.5 text-sm border border-theme-border rounded-xl outline-none focus:border-emerald-500"
          />
          {apps.length > 0 && (
            <div className="space-y-2">
              <div className="text-xs font-semibold text-theme-muted uppercase tracking-wide">
                {t('team.grantAccessTo')}
              </div>
              <div className="flex flex-wrap gap-2">
                {apps.map(a => (
                  <button
                    key={a.appSlug}
                    type="button"
                    onClick={() => toggleApp(a.appSlug)}
                    className={`px-3 py-1.5 text-xs font-semibold rounded-full border transition ${
                      selectedApp === a.appSlug
                        ? 'bg-emerald-500 text-white border-emerald-500'
                        : 'bg-white text-theme-muted border-theme-border hover:border-emerald-400'
                    }`}
                  >
                    {a.product?.name || a.name || a.appSlug}
                  </button>
                ))}
              </div>
            </div>
          )}
          <div className="flex gap-2">
            <button
              onClick={invite}
              disabled={inviting || !inviteEmail.trim() || !inviteName.trim() || !selectedApp}
              className="flex-1 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50"
            >
              {inviting ? t('team.sending') : t('team.sendInvite')}
            </button>
            <button
              onClick={() => setShowForm(false)}
              className="px-5 py-2.5 text-sm font-semibold text-theme-muted hover:text-theme-text"
            >
              {t('team.cancel')}
            </button>
          </div>
        </div>
      )}

      {pendingInvites.length > 0 && (
        <div className="bg-amber-50 border border-amber-200 rounded-2xl p-4 space-y-3">
          <div className="text-sm font-semibold text-amber-900">
            {t('team.pendingInvitations', { count: pendingInvites.length })}
          </div>
          <div className="divide-y divide-amber-100">
            {pendingInvites.map((inv) => (
              <div key={inv._id} className="flex items-center gap-3 py-2">
                <div className="w-8 h-8 rounded-full bg-amber-100 text-amber-700 text-xs font-bold flex items-center justify-center">
                  {inv.email?.[0]?.toUpperCase()}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-amber-900 truncate">{inv.email}</div>
                  <div className="text-xs text-amber-700">
                    {t('team.inviteExpiry', { date: new Date(inv.expiresAt).toLocaleDateString(), count: inv.appSlugs?.length || 0 })}
                  </div>
                </div>
                <button
                  onClick={() => copyUrl(inv.inviteUrl)}
                  className="text-xs text-amber-700 hover:underline px-2"
                >
                  {t('team.copyLink')}
                </button>
                <button
                  onClick={() => revokeInvite(inv._id)}
                  className="text-xs text-red-500 hover:text-red-700 px-2"
                >
                  {t('team.revoke')}
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="bg-background rounded-2xl border border-theme-border divide-y divide-gray-100">
        {members.map((m) => (
          <div key={m.id} className="p-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-secondary flex items-center justify-center text-white text-sm font-bold">
                {m.name?.[0]?.toUpperCase() || 'U'}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-theme-text truncate">
                  {m.name}
                  {m.isActive === false && (
                    <span className="ml-2 text-[10px] font-bold uppercase text-red-600 bg-red-50 px-1.5 py-0.5 rounded">
                      {t('team.inactive')}
                    </span>
                  )}
                </div>
                <div className="text-xs text-theme-muted truncate">{m.email}</div>
              </div>
              <span className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                m.isOwner ? 'bg-emerald-100 text-emerald-700' : 'bg-background-alt text-theme-muted'
              }`}>
                {m.isOwner ? t('team.owner') : (m.role === 'tenant_staff' ? t('team.staff') : m.role?.replace('tenant_', '') || t('team.member'))}
              </span>
              {!m.isOwner && (
                <>
                  <button
                    onClick={() => resetPassword(m.id)}
                    className="text-xs text-blue-600 hover:text-blue-800 px-2"
                    title="Generate password reset link"
                  >
                    {t('team.resetPassword')}
                  </button>
                  <button
                    onClick={() => toggleActive(m.id, !m.isActive)}
                    className="text-xs text-amber-600 hover:text-amber-800 px-2"
                    title={m.isActive === false ? t('team.activate') : t('team.deactivate')}
                  >
                    {m.isActive === false ? t('team.activate') : t('team.deactivate')}
                  </button>
                  <button
                    onClick={() => remove(m.id)}
                    className="text-xs text-red-500 hover:text-red-700 px-2"
                    title="Remove"
                  >
                    ✕
                  </button>
                </>
              )}
            </div>
            {resetLinks[m.id] && (
              <div className="mt-3 bg-blue-50 border border-blue-200 rounded-lg p-2 text-xs">
                <div className="font-semibold text-blue-900 mb-1">{t('team.resetLinkLabel')}</div>
                <div className="flex gap-2 items-center">
                  <input
                    readOnly
                    value={resetLinks[m.id]}
                    className="flex-1 px-2 py-1 text-xs bg-white border border-blue-200 rounded font-mono"
                  />
                  <button
                    onClick={() => copyUrl(resetLinks[m.id])}
                    className="px-2 py-1 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded"
                  >
                    {t('team.copy')}
                  </button>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

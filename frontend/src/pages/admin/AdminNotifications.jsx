import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../api/adminApi.js';
import Spinner from '../../components/shared/Spinner.jsx';

const EMPTY = { title: '', body: '', priority: 'normal', channels: ['in_app'], scope: { type: 'all' }, startAt: '', endAt: '' };

export default function AdminNotifications() {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY);
  const [history, setHistory] = useState([]);
  const [loading, setLoading] = useState(true);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  const loadHistory = async () => {
    try {
      const res = await adminApi.notificationsHistory();
      const items = res?.data?.items || res?.items || [];
      setHistory(Array.isArray(items) ? items : []);
    } catch { /* ignore */ }
    finally { setLoading(false); }
  };
  useEffect(() => { loadHistory(); }, []);

  const setField = (patch) => setForm((f) => ({ ...f, ...patch }));
  const toggleChannel = (ch) => {
    setForm((f) => ({
      ...f,
      channels: f.channels.includes(ch) ? f.channels.filter((c) => c !== ch) : [...f.channels, ch],
    }));
  };

  const handleSend = async () => {
    if (!form.title.trim()) { setError(t('adminNotifications.titleRequired')); return; }
    if (!window.confirm(t('adminNotifications.sendConfirm'))) return;
    setSending(true); setError(null); setSuccess(null);
    try {
      await adminApi.broadcastNotification({
        title: form.title,
        body: form.body,
        priority: form.priority,
        channels: form.channels,
        scope: form.scope,
        startAt: form.startAt || undefined,
        endAt: form.endAt || undefined,
      });
      setSuccess(t('adminNotifications.sent'));
      setForm(EMPTY);
      setTimeout(() => setSuccess(null), 2500);
      loadHistory();
    } catch (err) {
      setError(err?.response?.data?.message || t('adminNotifications.sendFailed'));
    } finally { setSending(false); }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-theme-text mb-1">{t('adminNotifications.title')}</h1>
        <p className="text-sm text-theme-muted">{t('adminNotifications.subtitle')}</p>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}
      {success && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-700">{success}</div>}

      <div className="bg-background rounded-2xl border border-theme-border p-6 space-y-4">
        <div>
          <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminNotifications.notifTitle')}</label>
          <input value={form.title} onChange={(e) => setField({ title: e.target.value })} placeholder={t('adminNotifications.titlePlaceholder')} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
        </div>
        <div>
          <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminNotifications.body')}</label>
          <textarea value={form.body} onChange={(e) => setField({ body: e.target.value })} rows={3} placeholder={t('adminNotifications.bodyPlaceholder')} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminNotifications.priority')}</label>
            <select value={form.priority} onChange={(e) => setField({ priority: e.target.value })} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none">
              <option value="normal">{t('adminNotifications.priorityNormal')}</option>
              <option value="important">{t('adminNotifications.priorityImportant')}</option>
              <option value="urgent">{t('adminNotifications.priorityUrgent')}</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminNotifications.scope')}</label>
            <select value={form.scope.type} onChange={(e) => setField({ scope: { ...form.scope, type: e.target.value } })} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none">
              <option value="all">{t('adminNotifications.scopeAll')}</option>
              <option value="tenants">{t('adminNotifications.scopeTenants')}</option>
              <option value="users">{t('adminNotifications.scopeUsers')}</option>
              <option value="roles">{t('adminNotifications.scopeRoles')}</option>
            </select>
          </div>
        </div>
        <div>
          <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminNotifications.channels')}</label>
          <div className="flex gap-4">
            {['in_app', 'email'].map((ch) => (
              <label key={ch} className="flex items-center gap-2 text-sm">
                <input type="checkbox" checked={form.channels.includes(ch)} onChange={() => toggleChannel(ch)} />
                {t(`adminNotifications.channel${ch === 'in_app' ? 'InApp' : 'Email'}`)}
              </label>
            ))}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminNotifications.startAt')}</label>
            <input type="datetime-local" value={form.startAt} onChange={(e) => setField({ startAt: e.target.value })} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminNotifications.endAt')}</label>
            <input type="datetime-local" value={form.endAt} onChange={(e) => setField({ endAt: e.target.value })} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
          </div>
        </div>
        <div className="flex justify-end pt-2">
          <button onClick={handleSend} disabled={sending} className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-40">
            {sending ? t('adminNotifications.sending') : t('adminNotifications.send')}
          </button>
        </div>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border text-sm font-semibold text-theme-text">{t('adminNotifications.history')}</div>
        {history.length === 0 ? (
          <div className="text-center py-12 text-sm text-theme-muted">{t('adminNotifications.noHistory')}</div>
        ) : (
          <table className="w-full">
            <thead className="bg-background-alt border-b border-theme-border">
              <tr>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminNotifications.colTitle')}</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminNotifications.colPriority')}</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminNotifications.colRecipients')}</th>
                <th className="text-right text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminNotifications.colSentAt')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {history.map((n) => (
                <tr key={n._id} className="hover:bg-background-alt transition">
                  <td className="px-6 py-3">
                    <div className="text-sm font-semibold text-theme-text">{n.title}</div>
                    {n.body && <div className="text-xs text-theme-muted line-clamp-1">{n.body}</div>}
                  </td>
                  <td className="px-6 py-3 text-xs text-theme-muted">{n.priority || 'normal'}</td>
                  <td className="px-6 py-3 text-sm text-theme-muted">{n.stats?.recipients ?? 0}</td>
                  <td className="px-6 py-3 text-right text-xs text-theme-muted">{n.sentAt ? new Date(n.sentAt).toLocaleString() : '—'}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

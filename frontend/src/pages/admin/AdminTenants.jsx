import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { adminApi } from '../../api/adminApi.js';
import Spinner from '../../components/shared/Spinner.jsx';
import Modal from '../../components/shared/Modal.jsx';

const EMPTY = { name: '', slug: '', ownerId: '' };

export default function AdminTenants() {
  const { t } = useTranslation();
  const [tenants, setTenants] = useState([]);
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [modalOpen, setModalOpen] = useState(false);
  const [editing, setEditing] = useState(null);
  const [form, setForm] = useState(EMPTY);
  const [saving, setSaving] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const [tenantRes, userRes] = await Promise.all([
        adminApi.listTenants(),
        adminApi.listUsers().catch(() => ({ data: { users: [] } })),
      ]);
      const tn = tenantRes?.data?.tenants || tenantRes?.tenants || tenantRes?.data || [];
      const us = userRes?.data?.users || userRes?.users || userRes?.data || [];
      setTenants(Array.isArray(tn) ? tn : []);
      setUsers(Array.isArray(us) ? us : []);
    } catch (err) {
      setError(err?.response?.data?.message || t('adminTenants.failedLoad'));
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (t) => { setEditing(t); setForm({ name: t.name, slug: t.slug, ownerId: t.ownerId || '' }); setModalOpen(true); };

  const handleSave = async () => {
    setSaving(true); setError(null);
    try {
      if (editing) {
        await adminApi.updateTenant(editing.id || editing._id, { name: form.name });
      } else {
        const payload = { name: form.name, slug: form.slug };
        if (form.ownerId) payload.ownerId = form.ownerId;
        await adminApi.createTenant(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || t('adminTenants.saveFailed'));
    } finally { setSaving(false); }
  };

  const handleToggle = async (t) => {
    try { await adminApi.toggleTenant(t.id || t._id); await load(); }
    catch (err) { setError(err?.response?.data?.message || t('adminTenants.toggleFailed')); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteTenant(deleteTarget.id || deleteTarget._id);
      setDeleteTarget(null);
      await load();
    } catch (err) { setError(err?.response?.data?.message || t('adminTenants.deleteFailed')); }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">{t('adminTenants.title')}</h1>
          <p className="text-sm text-theme-muted">{t('adminTenants.subtitle', { count: tenants.length })}</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition">
          {t('adminTenants.newTenant')}
        </button>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        <table className="w-full">
          <thead className="bg-background-alt border-b border-theme-border">
            <tr>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminTenants.tenant')}</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminTenants.apps')}</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminTenants.status')}</th>
              <th className="text-right text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminTenants.actions')}</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {tenants.map((ten) => (
              <tr key={ten.id || ten._id} className="hover:bg-background-alt transition">
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-theme-text">{ten.name}</div>
                  <div className="text-xs text-theme-muted">/{ten.slug}</div>
                </td>
                <td className="px-6 py-4 text-sm text-theme-muted">{t('adminTenants.appsCount', { count: ten.activeApps?.length || 0 })}</td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${ten.isActive ? 'bg-emerald-100 text-emerald-700' : 'bg-background-alt text-theme-muted'}`}>
                    {ten.isActive ? t('adminTenants.active') : t('adminTenants.inactive')}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-3">
                  <button onClick={() => openEdit(ten)} className="text-xs font-semibold text-blue-600 hover:text-blue-800">{t('adminTenants.edit')}</button>
                  <button onClick={() => handleToggle(ten)} className="text-xs font-semibold text-amber-600 hover:text-amber-800">{ten.isActive ? t('adminTenants.disable') : t('adminTenants.enable')}</button>
                  <button onClick={() => setDeleteTarget(ten)} className="text-xs font-semibold text-red-500 hover:text-red-700">{t('adminTenants.delete')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {tenants.length === 0 && <div className="text-center py-16 text-sm text-theme-muted">{t('adminTenants.noTenants')}</div>}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? t('adminTenants.editTenant') : t('adminTenants.addTenant')}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">{t('adminTenants.cancel')}</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-50">{saving ? t('adminTenants.saving') : t('adminTenants.saveTenant')}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminTenants.name')}</label>
            <input value={form.name} onChange={(e)=>set('name',e.target.value)} placeholder="Acme Corp" className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminTenants.slug')}</label>
            <input value={form.slug} onChange={(e)=>set('slug',e.target.value)} disabled={!!editing} placeholder="acme-corp" className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none disabled:bg-background-alt" />
          </div>
          {!editing && (
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">{t('adminTenants.ownerOptional')}</label>
              <select value={form.ownerId} onChange={(e)=>set('ownerId',e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none">
                <option value="">{t('adminTenants.none')}</option>
                {users.map((u) => (<option key={u.id || u._id} value={u.id || u._id}>{u.name} ({u.email})</option>))}
              </select>
            </div>
          )}
        </div>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title={t('adminTenants.deleteConfirmTitle')} size="sm"
        footer={
          <>
            <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">{t('adminTenants.cancel')}</button>
            <button onClick={handleDelete} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl">{t('adminTenants.delete')}</button>
          </>
        }
      >
        <p className="text-sm text-theme-muted">
          {t('adminTenants.deleteConfirmDesc', { name: deleteTarget?.name })}
        </p>
      </Modal>
    </div>
  );
}

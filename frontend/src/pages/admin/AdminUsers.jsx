import { useEffect, useState } from 'react';
import { adminApi } from '../../api/adminApi.js';
import Spinner from '../../components/shared/Spinner.jsx';
import Modal from '../../components/shared/Modal.jsx';

const EMPTY = { name: '', email: '', password: '', platformRole: 'user', tenantId: '', tenantRole: 'tenant_staff' };

export default function AdminUsers() {
  const [users, setUsers] = useState([]);
  const [tenants, setTenants] = useState([]);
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
      const [userRes, tenantRes] = await Promise.all([
        adminApi.listUsers(),
        adminApi.listTenants().catch(() => ({ data: { tenants: [] } })),
      ]);
      const u = userRes?.data?.users || userRes?.users || userRes?.data || [];
      const t = tenantRes?.data?.tenants || tenantRes?.tenants || tenantRes?.data || [];
      setUsers(Array.isArray(u) ? u : []);
      setTenants(Array.isArray(t) ? t : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load users');
    } finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (u) => { setEditing(u); setForm({ ...EMPTY, name: u.name, email: u.email, platformRole: u.platformRole }); setModalOpen(true); };

  const handleSave = async () => {
    setSaving(true); setError(null);
    try {
      if (editing) {
        await adminApi.updateUser(editing.id || editing._id, { name: form.name, platformRole: form.platformRole });
      } else {
        const payload = { name: form.name, email: form.email, password: form.password, platformRole: form.platformRole };
        if (form.tenantId) { payload.tenantId = form.tenantId; payload.tenantRole = form.tenantRole; }
        await adminApi.createUser(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleToggle = async (u) => {
    try { await adminApi.toggleUser(u.id || u._id); await load(); }
    catch (err) { setError(err?.response?.data?.message || 'Toggle failed'); }
  };

  const handlePromote = async (u) => {
    if (!window.confirm('Promote ' + u.name + ' to master admin?')) return;
    try { await adminApi.updateUser(u.id || u._id, { platformRole: 'ascentiq_master' }); await load(); }
    catch (err) { setError(err?.response?.data?.message || 'Promote failed'); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await adminApi.deleteUser(deleteTarget.id || deleteTarget._id);
      setDeleteTarget(null);
      await load();
    } catch (err) { setError(err?.response?.data?.message || 'Delete failed'); }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">Users</h1>
          <p className="text-sm text-theme-muted">{users.length} users</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition">
          + New User
        </button>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        <table className="w-full">
          <thead className="bg-background-alt border-b border-theme-border">
            <tr>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">User</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Role</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Status</th>
              <th className="text-right text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((u) => (
              <tr key={u.id || u._id} className="hover:bg-background-alt transition">
                <td className="px-6 py-4">
                  <div className="text-sm font-semibold text-theme-text">{u.name}</div>
                  <div className="text-xs text-theme-muted">{u.email}</div>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${u.platformRole === 'ascentiq_master' ? 'bg-purple-100 text-purple-700' : 'bg-background-alt text-theme-muted'}`}>
                    {u.platformRole === 'ascentiq_master' ? 'MASTER' : 'USER'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${u.isActive !== false ? 'bg-emerald-100 text-emerald-700' : 'bg-background-alt text-theme-muted'}`}>
                    {u.isActive !== false ? 'Active' : 'Inactive'}
                  </span>
                </td>
                <td className="px-6 py-4 text-right space-x-3">
                  <button onClick={() => openEdit(u)} className="text-xs font-semibold text-blue-600 hover:text-blue-800">Edit</button>
                  <button onClick={() => handleToggle(u)} className="text-xs font-semibold text-amber-600 hover:text-amber-800">{u.isActive !== false ? 'Disable' : 'Enable'}</button>
                  {u.platformRole !== 'ascentiq_master' && (
                    <button onClick={() => handlePromote(u)} className="text-xs font-semibold text-purple-600 hover:text-purple-800">Promote</button>
                  )}
                  <button onClick={() => setDeleteTarget(u)} className="text-xs font-semibold text-red-500 hover:text-red-700">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {users.length === 0 && <div className="text-center py-16 text-sm text-theme-muted">No users yet</div>}
      </div>

      <Modal open={modalOpen} onClose={() => setModalOpen(false)} title={editing ? 'Edit User' : 'Add User'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-50">{saving ? 'Saving…' : 'Save User'}</button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">Name *</label>
            <input value={form.name} onChange={(e)=>set('name',e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
          </div>
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">Email *</label>
            <input type="email" value={form.email} onChange={(e)=>set('email',e.target.value)} disabled={!!editing} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none disabled:bg-background-alt" />
          </div>
          {!editing && (
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Password *</label>
              <input type="password" value={form.password} onChange={(e)=>set('password',e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none" />
            </div>
          )}
          <div>
            <label className="block text-xs font-semibold text-theme-muted mb-1.5">Platform Role</label>
            <select value={form.platformRole} onChange={(e)=>set('platformRole',e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none">
              <option value="user">User</option>
              <option value="ascentiq_master">Master Admin</option>
            </select>
          </div>
          {!editing && (
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Assign to Tenant (optional)</label>
              <select value={form.tenantId} onChange={(e)=>set('tenantId',e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none">
                <option value="">— None —</option>
                {tenants.map((t) => (<option key={t.id || t._id} value={t.id || t._id}>{t.name}</option>))}
              </select>
            </div>
          )}
          {!editing && form.tenantId && (
            <div>
              <label className="block text-xs font-semibold text-theme-muted mb-1.5">Tenant Role</label>
              <select value={form.tenantRole} onChange={(e)=>set('tenantRole',e.target.value)} className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none">
                <option value="tenant_staff">Staff</option>
                <option value="tenant_admin">Tenant Admin</option>
              </select>
            </div>
          )}
        </div>
      </Modal>

      <Modal open={!!deleteTarget} onClose={() => setDeleteTarget(null)} title="Delete User?" size="sm"
        footer={
          <>
            <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">Cancel</button>
            <button onClick={handleDelete} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl">Delete</button>
          </>
        }
      >
        <p className="text-sm text-theme-muted">Delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  );
}

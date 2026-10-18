import { useEffect, useState } from 'react';
import { productsApi } from '../../api/productsApi.js';
import Spinner from '../../components/shared/Spinner.jsx';
import Modal from '../../components/shared/Modal.jsx';

const EMPTY = {
  slug: '', name: '', shortName: '', tagline: '', description: '',
  category: 'development', type: 'saas', status: 'available',
  icon: '🚀', color: '#22C79A', pricingLabel: '', startingPrice: 0,
  currency: 'INR', isActive: true, isPublic: true,
};

export default function AdminProducts() {
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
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
      const [prodRes, catRes] = await Promise.all([
        productsApi.adminList(),
        productsApi.categories().catch(() => ({ data: { categories: [] } })),
      ]);
      const p = prodRes?.data?.products || prodRes?.products || prodRes?.data || [];
      const c = catRes?.data?.categories || catRes?.categories || [];
      setProducts(Array.isArray(p) ? p : []);
      setCategories(Array.isArray(c) ? c : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load products');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    setEditing(p);
    setForm({ ...EMPTY, ...p });
    setModalOpen(true);
  };

  const handleSave = async () => {
    setSaving(true);
    setError(null);
    try {
      const payload = { ...form };
      if (editing) {
        await productsApi.adminUpdate(editing.slug, payload);
      } else {
        await productsApi.adminCreate(payload);
      }
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await productsApi.adminDelete(deleteTarget.slug);
      setDeleteTarget(null);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Delete failed');
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">Products</h1>
          <p className="text-sm text-theme-muted">{products.length} products across all categories</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition"
        >
          + New Product
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>
      )}

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        <table className="w-full">
          <thead className="bg-background-alt border-b border-theme-border">
            <tr>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Product</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Category</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Type</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Status</th>
              <th className="text-right text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Price</th>
              <th className="text-right text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {products.map((p) => (
              <tr key={p.slug} className="hover:bg-background-alt transition">
                <td className="px-6 py-4">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{p.icon || '📦'}</span>
                    <div>
                      <div className="text-sm font-semibold text-theme-text">{p.name}</div>
                      <div className="text-xs text-theme-muted">/{p.slug}</div>
                    </div>
                  </div>
                </td>
                <td className="px-6 py-4 text-sm text-theme-muted">{p.category}</td>
                <td className="px-6 py-4">
                  <span className="text-xs px-2 py-0.5 rounded-full bg-background-alt text-theme-muted font-medium">
                    {p.type || 'saas'}
                  </span>
                </td>
                <td className="px-6 py-4">
                  <span className={`text-xs font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                    p.status === 'available' ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
                  }`}>
                    {p.status}
                  </span>
                </td>
                <td className="px-6 py-4 text-right text-sm font-semibold text-theme-text">
                  {p.pricingLabel || 'Free'}
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openEdit(p)} className="text-xs font-semibold text-blue-600 hover:text-blue-800 mr-3">Edit</button>
                  <button onClick={() => setDeleteTarget(p)} className="text-xs font-semibold text-red-500 hover:text-red-700">Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <div className="text-center py-16 text-sm text-theme-muted">No products yet</div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Product' : 'Add Product'}
        size="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-50">
              {saving ? 'Saving…' : 'Save Product'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Slug *"><input value={form.slug} onChange={(e)=>set('slug',e.target.value)} disabled={!!editing} className="inp" /></Field>
          <Field label="Name *"><input value={form.name} onChange={(e)=>set('name',e.target.value)} className="inp" /></Field>
          <Field label="Short Name"><input value={form.shortName} onChange={(e)=>set('shortName',e.target.value)} className="inp" /></Field>
          <Field label="Tagline"><input value={form.tagline} onChange={(e)=>set('tagline',e.target.value)} className="inp" /></Field>
          <Field label="Category *">
            <select value={form.category} onChange={(e)=>set('category',e.target.value)} className="inp">
              {categories.length === 0 && <option value="development">development</option>}
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label="Type">
            <select value={form.type} onChange={(e)=>set('type',e.target.value)} className="inp">
              <option value="saas">saas</option>
              <option value="standalone">standalone</option>
              <option value="external">external</option>
              <option value="ai-agent">ai-agent</option>
            </select>
          </Field>
          <Field label="Status">
            <select value={form.status} onChange={(e)=>set('status',e.target.value)} className="inp">
              <option value="available">available</option>
              <option value="beta">beta</option>
              <option value="soon">soon</option>
            </select>
          </Field>
          <Field label="Icon (emoji)"><input value={form.icon} onChange={(e)=>set('icon',e.target.value)} className="inp" /></Field>
          <Field label="Pricing Label"><input value={form.pricingLabel} onChange={(e)=>set('pricingLabel',e.target.value)} placeholder="From ₹999/mo" className="inp" /></Field>
          <Field label="Starting Price"><input type="number" value={form.startingPrice} onChange={(e)=>set('startingPrice',Number(e.target.value))} className="inp" /></Field>
          <div className="col-span-2">
            <Field label="Description">
              <textarea value={form.description} onChange={(e)=>set('description',e.target.value)} rows={3} className="inp" />
            </Field>
          </div>
        </div>
        <style>{`.inp { width:100%; padding:8px 12px; border:1px solid #e5e7eb; border-radius:8px; font-size:14px; outline:none; } .inp:focus { border-color:#111827; }`}</style>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Product?"
        size="sm"
        footer={
          <>
            <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">Cancel</button>
            <button onClick={handleDelete} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl">Delete</button>
          </>
        }
      >
        <p className="text-sm text-theme-muted">Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This cannot be undone.</p>
      </Modal>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div>
      <label className="block text-xs font-semibold text-theme-muted mb-1.5">{label}</label>
      {children}
    </div>
  );
}

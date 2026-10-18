import { useEffect, useState } from 'react';
import { productsApi } from '../../api/productsApi.js';
import Spinner from '../../components/shared/Spinner.jsx';
import Modal from '../../components/shared/Modal.jsx';

const EMPTY = { slug: '', name: '', description: '', icon: '📁', color: '#22C79A', isActive: true, isPublic: true, sortOrder: 0 };

export default function AdminCategories() {
  const [categories, setCategories] = useState([]);
  const [products, setProducts] = useState([]);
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
      const [catRes, prodRes] = await Promise.all([
        productsApi.adminCategoryList().catch(() => ({ data: { categories: [] } })),
        productsApi.adminList().catch(() => ({ data: { products: [] } })),
      ]);
      const c = catRes?.data?.categories || catRes?.categories || [];
      const p = prodRes?.data?.products || prodRes?.products || prodRes?.data || [];
      setCategories(Array.isArray(c) ? c : []);
      setProducts(Array.isArray(p) ? p : []);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const openCreate = () => { setEditing(null); setForm(EMPTY); setModalOpen(true); };
  const openEdit = (c) => { setEditing(c); setForm({ ...EMPTY, ...c }); setModalOpen(true); };

  const handleSave = async () => {
    setSaving(true); setError(null);
    try {
      if (editing) await productsApi.adminCategoryUpdate(editing.slug, form);
      else await productsApi.adminCategoryCreate(form);
      setModalOpen(false);
      await load();
    } catch (err) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally { setSaving(false); }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    try {
      await productsApi.adminCategoryDelete(deleteTarget.slug);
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
          <h1 className="text-2xl font-bold text-theme-text mb-1">Categories</h1>
          <p className="text-sm text-theme-muted">{categories.length} categories</p>
        </div>
        <button onClick={openCreate} className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition">
          + New Category
        </button>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {categories.map((cat) => {
          const count = products.filter((p) => p.category === cat.slug).length;
          const color = cat.color || '#22C79A';
          return (
            <div key={cat.slug} className="bg-background rounded-2xl border border-theme-border p-6 hover:shadow-lg transition">
              <div className="flex items-start justify-between mb-4">
                <div className="w-14 h-14 rounded-2xl flex items-center justify-center text-3xl" style={{ background: `${color}15` }}>
                  {cat.icon || '📁'}
                </div>
                <span className="text-xs font-bold text-theme-muted">{count}</span>
              </div>
              <h3 className="text-lg font-bold text-theme-text mb-1">{cat.name}</h3>
              <p className="text-sm text-theme-muted mb-3">/{cat.slug}</p>
              {cat.description && <p className="text-xs text-theme-muted line-clamp-2 mb-4">{cat.description}</p>}
              <div className="flex items-center gap-2 pt-3 border-t border-theme-border">
                <button onClick={() => openEdit(cat)} className="text-xs font-semibold text-blue-600 hover:text-blue-800">Edit</button>
                <span className="text-theme-muted">·</span>
                <button onClick={() => setDeleteTarget(cat)} className="text-xs font-semibold text-red-500 hover:text-red-700">Delete</button>
              </div>
            </div>
          );
        })}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? 'Edit Category' : 'Add Category'}
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">Cancel</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-50">
              {saving ? 'Saving…' : 'Save Category'}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label="Slug *"><input value={form.slug} onChange={(e)=>set('slug',e.target.value)} disabled={!!editing} className="inp" /></Field>
          <Field label="Name *"><input value={form.name} onChange={(e)=>set('name',e.target.value)} className="inp" /></Field>
          <Field label="Icon (emoji)"><input value={form.icon} onChange={(e)=>set('icon',e.target.value)} className="inp" /></Field>
          <Field label="Color (hex)"><input value={form.color} onChange={(e)=>set('color',e.target.value)} className="inp" /></Field>
          <div className="col-span-2">
            <Field label="Description">
              <textarea value={form.description} onChange={(e)=>set('description',e.target.value)} rows={3} className="inp" />
            </Field>
          </div>
          <Field label="Sort Order"><input type="number" value={form.sortOrder} onChange={(e)=>set('sortOrder',Number(e.target.value))} className="inp" /></Field>
          <div className="flex items-end pb-2">
            <label className="flex items-center gap-2 text-sm"><input type="checkbox" checked={form.isActive} onChange={(e)=>set('isActive',e.target.checked)} /> Active</label>
          </div>
        </div>
        <style>{`.inp { width:100%; padding:8px 12px; border:1px solid #e5e7eb; border-radius:8px; font-size:14px; outline:none; } .inp:focus { border-color:#111827; }`}</style>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title="Delete Category?"
        size="sm"
        footer={
          <>
            <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">Cancel</button>
            <button onClick={handleDelete} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl">Delete</button>
          </>
        }
      >
        <p className="text-sm text-theme-muted">Delete <strong>{deleteTarget?.name}</strong>? Products in this category will keep their reference but the category won't appear in filters.</p>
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

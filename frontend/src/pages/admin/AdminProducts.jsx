import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../context/LanguageContext.jsx';
import { productsApi } from '../../api/productsApi.js';
import Spinner from '../../components/shared/Spinner.jsx';
import Modal from '../../components/shared/Modal.jsx';

const EMPTY = {
  slug: '', name: '', shortName: '', tagline: '', description: '',
  category: 'development', type: 'saas', status: 'available',
  icon: '🚀', color: '#22C79A', pricingLabel: '', startingPrice: 0,
  currency: 'INR', isActive: true, isPublic: true,
};

function localizeProduct(product, locale) {
  if (!product) return product;
  if (locale === 'en' || !product.translations?.[locale]) return product;
  const tr = product.translations[locale];
  return {
    ...product,
    name: tr.name || product.name,
    tagline: tr.tagline || product.tagline,
    description: tr.description || product.description,
    badge: tr.badge || product.badge,
    pricingLabel: tr.pricingLabel || product.pricingLabel,
  };
}

export default function AdminProducts() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const [rawProducts, setRawProducts] = useState([]);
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
      setProducts(Array.isArray(p) ? p.map((item) => localizeProduct(item, locale)) : []);
      setCategories(Array.isArray(c) ? c : []);
    } catch (err) {
      setError(err?.response?.data?.message || t('adminProducts.failedLoad'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);
  useEffect(() => {
    if (rawProducts.length > 0) {
      setProducts(rawProducts.map((item) => localizeProduct(item, locale)));
    }
  }, [locale]);

  const openCreate = () => {
    setEditing(null);
    setForm(EMPTY);
    setModalOpen(true);
  };

  const openEdit = (p) => {
    const raw = rawProducts.find((r) => r.slug === p.slug) || p;
    setEditing(raw);
    setForm({ ...EMPTY, ...raw });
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
      setError(err?.response?.data?.message || t('adminProducts.saveFailed'));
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
      setError(err?.response?.data?.message || t('adminProducts.deleteFailed'));
    }
  };

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">{t('adminProducts.title')}</h1>
          <p className="text-sm text-theme-muted">{t('adminProducts.subtitle', { count: products.length })}</p>
        </div>
        <button
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition"
        >
          {t('adminProducts.newProduct')}
        </button>
      </div>

      {error && (
        <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>
      )}

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        <table className="w-full">
          <thead className="bg-background-alt border-b border-theme-border">
            <tr>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminProducts.product')}</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminProducts.category')}</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminProducts.type')}</th>
              <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminProducts.status')}</th>
              <th className="text-right text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminProducts.price')}</th>
              <th className="text-right text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('adminProducts.actions')}</th>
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
                  {p.pricingLabel || t('adminProducts.free')}
                </td>
                <td className="px-6 py-4 text-right">
                  <button onClick={() => openEdit(p)} className="text-xs font-semibold text-blue-600 hover:text-blue-800 mr-3">{t('adminProducts.edit')}</button>
                  <button onClick={() => setDeleteTarget(p)} className="text-xs font-semibold text-red-500 hover:text-red-700">{t('adminProducts.delete')}</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {products.length === 0 && (
          <div className="text-center py-16 text-sm text-theme-muted">{t('adminProducts.noProducts')}</div>
        )}
      </div>

      <Modal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        title={editing ? t('adminProducts.editProduct') : t('adminProducts.addProduct')}
        size="lg"
        footer={
          <>
            <button onClick={() => setModalOpen(false)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">{t('adminProducts.cancel')}</button>
            <button onClick={handleSave} disabled={saving} className="px-5 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-50">
              {saving ? t('adminProducts.saving') : t('adminProducts.saveProduct')}
            </button>
          </>
        }
      >
        <div className="grid grid-cols-2 gap-4">
          <Field label={t('adminProducts.slug')}><input value={form.slug} onChange={(e)=>set('slug',e.target.value)} disabled={!!editing} className="inp" /></Field>
          <Field label={t('adminProducts.name')}><input value={form.name} onChange={(e)=>set('name',e.target.value)} className="inp" /></Field>
          <Field label={t('adminProducts.shortName')}><input value={form.shortName} onChange={(e)=>set('shortName',e.target.value)} className="inp" /></Field>
          <Field label={t('adminProducts.tagline')}><input value={form.tagline} onChange={(e)=>set('tagline',e.target.value)} className="inp" /></Field>
          <Field label={t('adminProducts.categoryLabel')}>
            <select value={form.category} onChange={(e)=>set('category',e.target.value)} className="inp">
              {categories.length === 0 && <option value="development">development</option>}
              {categories.map((c) => <option key={c.slug} value={c.slug}>{c.name}</option>)}
            </select>
          </Field>
          <Field label={t('adminProducts.typeLabel')}>
            <select value={form.type} onChange={(e)=>set('type',e.target.value)} className="inp">
              <option value="saas">saas</option>
              <option value="standalone">standalone</option>
              <option value="external">external</option>
              <option value="ai-agent">ai-agent</option>
            </select>
          </Field>
          <Field label={t('adminProducts.statusLabel')}>
            <select value={form.status} onChange={(e)=>set('status',e.target.value)} className="inp">
              <option value="available">available</option>
              <option value="beta">beta</option>
              <option value="soon">soon</option>
            </select>
          </Field>
          <Field label={t('adminProducts.icon')}><input value={form.icon} onChange={(e)=>set('icon',e.target.value)} className="inp" /></Field>
          <Field label={t('adminProducts.pricingLabel')}><input value={form.pricingLabel} onChange={(e)=>set('pricingLabel',e.target.value)} placeholder="From ₹999/mo" className="inp" /></Field>
          <Field label={t('adminProducts.startingPrice')}><input type="number" value={form.startingPrice} onChange={(e)=>set('startingPrice',Number(e.target.value))} className="inp" /></Field>
          <div className="col-span-2">
            <Field label={t('adminProducts.description')}>
              <textarea value={form.description} onChange={(e)=>set('description',e.target.value)} rows={3} className="inp" />
            </Field>
          </div>
        </div>
        <style>{`.inp { width:100%; padding:8px 12px; border:1px solid #e5e7eb; border-radius:8px; font-size:14px; outline:none; } .inp:focus { border-color:#111827; }`}</style>
      </Modal>

      <Modal
        open={!!deleteTarget}
        onClose={() => setDeleteTarget(null)}
        title={t('adminProducts.deleteConfirmTitle')}
        size="sm"
        footer={
          <>
            <button onClick={() => setDeleteTarget(null)} className="px-4 py-2 text-sm font-semibold text-theme-muted hover:text-theme-text">{t('adminProducts.cancel')}</button>
            <button onClick={handleDelete} className="px-5 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-xl">{t('adminProducts.delete')}</button>
          </>
        }
      >
        <p className="text-sm text-theme-muted">
          {t('adminProducts.deleteConfirmDesc', { name: deleteTarget?.name })}
        </p>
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

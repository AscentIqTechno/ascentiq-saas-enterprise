import { useTranslation } from "react-i18next";
import hrmsI18n from "./i18n";
import { useEffect, useState, useCallback } from 'react';
import {
  Building2, Plus, Search, Pencil, Trash2, X, AlertCircle,
  ChevronLeft, ChevronRight, Users, IndianRupee,
} from 'lucide-react';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const INPUT =
  'w-full px-3 py-2 text-sm bg-background border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500';

const fmtMoney = (paise) => {
  if (!paise && paise !== 0) return '—';
  // stored as rupees in model; assume already rupees
  return new Intl.NumberFormat('en-IN', { style: 'currency', currency: 'INR', maximumFractionDigits: 0 }).format(paise);
};

export default function HRMSDepartments() {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [items, setItems] = useState([]);
  const [total, setTotal] = useState(0);
  const [page, setPage] = useState(1);
  const [limit] = useState(20);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const [search, setSearch] = useState('');
  const [editing, setEditing] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [allDepartments, setAllDepartments] = useState([]);

  // Load all departments once (for parent dropdown in the form)
  useEffect(() => {
    hrmsApi.listDepartments({ limit: 200 })
      .then((res) => {
        const data = res?.data || res?.items || [];
        setAllDepartments(Array.isArray(data) ? data : []);
      })
      .catch(() => setAllDepartments([]));
  }, []);

  const load = useCallback(() => {
    setLoading(true);
    setError(null);

    const params = { page, limit };
    if (search.trim()) params.q = search.trim();

    hrmsApi.listDepartments(params)
      .then((res) => {
        const list = res?.data || res?.items || [];
        const count = res?.pagination?.total ?? res?.total ?? list.length;
        setItems(Array.isArray(list) ? list : []);
        setTotal(count);
      })
      .catch((err) => {
        setError(err?.response?.data?.message || 'Failed to load departments');
        setItems([]);
        setTotal(0);
      })
      .finally(() => setLoading(false));
  }, [page, limit, search]);

  useEffect(() => { load(); }, [load]);

  const refreshAll = () => {
    load();
    hrmsApi.listDepartments({ limit: 200 })
      .then((res) => {
        const data = res?.data || res?.items || [];
        setAllDepartments(Array.isArray(data) ? data : []);
      })
      .catch(() => {});
  };

  const totalPages = Math.max(1, Math.ceil(total / limit));

  return (
    <div className="max-w-7xl mx-auto space-y-5 px-6 py-5">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-theme-text">{t("pages.departments")}</h1>
          <p className="text-xs text-theme-muted mt-0.5">
            {total === 0 ? "" : t("departments.total", { count: total })}
          </p>
        </div>
        <button
          onClick={() => setEditing('new')}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition shadow-sm"
        >
          <Plus className="w-4 h-4" />{t("departments.add")}</button>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border p-4">
        <div className="relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-theme-muted" />
          <input
            value={search}
            onChange={(e) => { setSearch(e.target.value); setPage(1); }}
            placeholder={t("departments.searchPlaceholder")}
            className="w-full pl-9 pr-3 py-2 text-sm bg-background-alt border border-theme-border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500/30 focus:border-blue-500"
          />
        </div>
      </div>

      <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
        {loading ? (
          <div className="py-20 flex justify-center"><Spinner size="lg" /></div>
        ) : error ? (
          <div className="py-16 text-center">
            <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
            <p className="text-sm text-theme-muted mb-4">{error}</p>
            <button onClick={load} className="text-sm font-semibold text-blue-600">{t("departments.retry")}</button>
          </div>
        ) : items.length === 0 ? (
          <div className="py-16 text-center">
            <Building2 className="w-12 h-12 text-theme-muted mx-auto mb-3 opacity-50" />
            <h3 className="text-sm font-semibold text-theme-text mb-1">
              {search ? 'No matching departments' : 'No departments yet'}
            </h3>
            <p className="text-xs text-theme-muted mb-5">
              {search ? 'Try a different search' : 'Create your first department to organize your team'}
            </p>
            {!search && (
              <button
                onClick={() => setEditing('new')}
                className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg"
              >
                <Plus className="w-4 h-4" />{t("departments.add")}</button>
            )}
          </div>
        ) : (
          <>
            <div className="hidden md:block overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="bg-background-alt text-xs uppercase tracking-wider text-theme-muted">
                  <tr>
                    <th className="text-left px-5 py-3 font-semibold">{t("departments.code")}</th>
                    <th className="text-left px-5 py-3 font-semibold">Name</th>
                    <th className="text-left px-5 py-3 font-semibold">Head</th>
                    <th className="text-left px-5 py-3 font-semibold">Employees</th>
                    <th className="text-left px-5 py-3 font-semibold">{t("departments.budget")}</th>
                    <th className="text-right px-5 py-3 font-semibold">{t("departments.actions")}</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-theme-border">
                  {items.map((d) => (
                    <tr key={d._id} className="hover:bg-background-alt/50 transition">
                      <td className="px-5 py-3">
                        <span className="inline-block px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-mono font-semibold">
                          {d.code}
                        </span>
                      </td>
                      <td className="px-5 py-3">
                        <div className="font-semibold text-theme-text">{d.name}</div>
                        {d.description && (
                          <div className="text-xs text-theme-muted truncate max-w-xs">{d.description}</div>
                        )}
                      </td>
                      <td className="px-5 py-3 text-theme-text">
                        {d.head ? `${d.head.firstName} ${d.head.lastName || ''}`.trim() : <span className="text-theme-muted">—</span>}
                      </td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1 text-theme-text">
                          <Users className="w-3.5 h-3.5 text-theme-muted" />
                          {d.employeeCount ?? 0}
                        </span>
                      </td>
                      <td className="px-5 py-3 text-theme-muted text-xs">
                        {d.budget ? fmtMoney(d.budget) : '—'}
                      </td>
                      <td className="px-5 py-3 text-right">
                        <div className="inline-flex items-center gap-1">
                          <button onClick={() => setEditing(d)} className="p-1.5 rounded-md text-theme-muted hover:text-blue-600 hover:bg-blue-50" title="Edit">
                            <Pencil className="w-4 h-4" />
                          </button>
                          <button onClick={() => setDeleting(d)} className="p-1.5 rounded-md text-theme-muted hover:text-red-600 hover:bg-red-50" title="Delete">
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <div className="md:hidden divide-y divide-theme-border">
              {items.map((d) => (
                <div key={d._id} className="p-4">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-lg bg-blue-50 flex items-center justify-center flex-shrink-0">
                      <Building2 className="w-5 h-5 text-blue-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-semibold text-theme-text truncate">{d.name}</span>
                        <span className="text-[10px] font-mono text-blue-700 bg-blue-50 px-1.5 py-0.5 rounded">{d.code}</span>
                      </div>
                      {d.head && <div className="text-xs text-theme-muted mt-1">{t("departments.headLabel")}: {d.head.firstName} {d.head.lastName}</div>}
                      <div className="mt-2 flex flex-wrap gap-3 text-xs text-theme-muted">
                        <span className="flex items-center gap-1"><Users className="w-3 h-3" />{t("departments.employeesSuffix", { count: d.employeeCount ?? 0 })}</span>
                        {d.budget ? <span className="flex items-center gap-1"><IndianRupee className="w-3 h-3" />{fmtMoney(d.budget)}</span> : null}
                      </div>
                    </div>
                  </div>
                  <div className="mt-3 flex justify-end gap-2">
                    <button onClick={() => setEditing(d)} className="text-xs font-semibold text-blue-600 px-3 py-1.5 rounded-md hover:bg-blue-50">{t("departments.editBtn")}</button>
                    <button onClick={() => setDeleting(d)} className="text-xs font-semibold text-red-600 px-3 py-1.5 rounded-md hover:bg-red-50">{t("departments.deleteBtn")}</button>
                  </div>
                </div>
              ))}
            </div>

            {totalPages > 1 && (
              <div className="px-5 py-3 border-t border-theme-border flex items-center justify-between">
                <span className="text-xs text-theme-muted">Page {page} of {totalPages}</span>
                <div className="flex items-center gap-1">
                  <button onClick={() => setPage((p) => Math.max(1, p - 1))} disabled={page <= 1} className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30">
                    <ChevronLeft className="w-4 h-4" />
                  </button>
                  <button onClick={() => setPage((p) => Math.min(totalPages, p + 1))} disabled={page >= totalPages} className="p-1.5 rounded-md text-theme-muted hover:text-theme-text hover:bg-background-alt disabled:opacity-30">
                    <ChevronRight className="w-4 h-4" />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {editing && (
        <DepartmentFormModal
          department={editing === 'new' ? null : editing}
          allDepartments={allDepartments}
          onClose={() => setEditing(null)}
          onSaved={() => { setEditing(null); refreshAll(); }}
        />
      )}

      {deleting && (
        <ConfirmDeleteModal
          department={deleting}
          onClose={() => setDeleting(null)}
          onConfirmed={() => { setDeleting(null); refreshAll(); }}
        />
      )}
    </div>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Department Form Modal
// ════════════════════════════════════════════════════════════════════
function DepartmentFormModal({ department, allDepartments, onClose, onSaved }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const isEdit = !!department;
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const [form, setForm] = useState(() => ({
    name: department?.name || '',
    code: department?.code || '',
    description: department?.description || '',
    budget: department?.budget || '',
    parentDepartment: department?.parentDepartment?._id || department?.parentDepartment || '',
  }));

  const set = (k, v) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async (e) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      name: form.name.trim(),
      code: form.code.trim().toUpperCase(),
    };
    if (form.description.trim()) payload.description = form.description.trim();
    if (form.budget !== '' && form.budget !== null) payload.budget = Number(form.budget);
    if (form.parentDepartment) payload.parentDepartment = form.parentDepartment;

    try {
      if (isEdit) {
        await hrmsApi.updateDepartment(department._id, payload);
      } else {
        await hrmsApi.createDepartment(payload);
      }
      onSaved();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to save department');
    } finally {
      setSaving(false);
    }
  };

  const parentOptions = allDepartments.filter((d) => d._id !== department?._id);

  return (
    <Modal onClose={onClose} title={isEdit ? t("departments.editTitle") : t("departments.addTitle")} maxWidth="max-w-xl">
      <form onSubmit={submit}>
        <div className="p-6 space-y-4">
          {error && (
            <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2">
              <Field label={t("departments.name")}>
                <input value={form.name} onChange={(e) => set('name', e.target.value)} required className={INPUT} placeholder={t("departments.namePlaceholder")||"e.g. Engineering"} />
              </Field>
            </div>
            <Field label={t("departments.codeLabel")}>
              <input
                value={form.code}
                onChange={(e) => set('code', e.target.value.toUpperCase())}
                required
                className={`${INPUT} font-mono`}
                placeholder={t("departments.codePlaceholder")}
                maxLength={10}
              />
            </Field>
          </div>

          <Field label={t("departments.desc")}>
            <textarea
              value={form.description}
              onChange={(e) => set('description', e.target.value)}
              rows={3}
              className={INPUT}
              placeholder={t("departments.descPlaceholder")}
            />
          </Field>

          <div className="grid grid-cols-2 gap-4">
            <Field label={t("departments.budget")}>
              <input
                type="number"
                min="0"
                step="1"
                value={form.budget}
                onChange={(e) => set('budget', e.target.value)}
                className={INPUT}
                placeholder={t("departments.budgetPlaceholder")}
              />
            </Field>

            <Field label={t("departments.parent")}>
              <select
                value={form.parentDepartment}
                onChange={(e) => set('parentDepartment', e.target.value)}
                className={INPUT}
              >
                <option value="">{t("departments.none")}</option>
                {parentOptions.map((d) => (
                  <option key={d._id} value={d._id}>{d.name}</option>
                ))}
              </select>
            </Field>
          </div>
        </div>

        <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
          <button type="button" onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">{t("departments.cancel")}</button>
          <button type="submit" disabled={saving} className="px-4 py-2 text-sm font-semibold text-white bg-blue-500 hover:bg-blue-600 rounded-lg disabled:opacity-50">
            {saving ? t("departments.saving") : isEdit ? t("departments.save") : t("departments.create")}
          </button>
        </div>
      </form>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════════
//  Confirm Delete
// ════════════════════════════════════════════════════════════════════
function ConfirmDeleteModal({ department, onClose, onConfirmed }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);

  const handleDelete = async () => {
    setBusy(true);
    setError(null);
    try {
      await hrmsApi.deleteDepartment(department._id);
      onConfirmed();
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to delete');
      setBusy(false);
    }
  };

  return (
    <Modal onClose={onClose} title="Delete department" maxWidth="max-w-md">
      <div className="p-6">
        <div className="flex gap-3">
          <div className="w-10 h-10 rounded-full bg-red-50 flex items-center justify-center flex-shrink-0">
            <Trash2 className="w-5 h-5 text-red-600" />
          </div>
          <div className="min-w-0">
            <p className="text-sm text-theme-text">
              {t("departments.deleteConfirm", { name: department.name })}
            </p>
            <p className="text-xs text-theme-muted mt-1">
              {t("departments.deleteBlocked")}
            </p>
          </div>
        </div>
        {error && <p className="mt-4 text-sm text-red-600">{error}</p>}
      </div>
      <div className="px-6 py-4 border-t border-theme-border flex justify-end gap-2">
        <button onClick={onClose} className="px-4 py-2 text-sm font-semibold text-theme-text rounded-lg hover:bg-background-alt">{t("departments.cancel")}</button>
        <button onClick={handleDelete} disabled={busy} className="px-4 py-2 text-sm font-semibold text-white bg-red-500 hover:bg-red-600 rounded-lg disabled:opacity-50">
          {busy ? 'Deleting…' : 'Delete'}
        </button>
      </div>
    </Modal>
  );
}

// ════════════════════════════════════════════════════════════════════
//  UI primitives
// ════════════════════════════════════════════════════════════════════
function Field({ label, children, full }) {
  return (
    <label className={`block ${full ? 'col-span-2' : ''}`}>
      <span className="block text-xs font-semibold text-theme-text mb-1.5">{label}</span>
      {children}
    </label>
  );
}

function Modal({ children, onClose, title, maxWidth = 'max-w-2xl' }) {
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <div className={`relative w-full ${maxWidth} bg-background rounded-2xl shadow-2xl border border-theme-border overflow-hidden`}>
        <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
          <h3 className="text-base font-semibold text-theme-text">{t("departments.title")}</h3>
          <button onClick={onClose} className="text-theme-muted hover:text-theme-text p-1 rounded-md hover:bg-background-alt">
            <X className="w-4 h-4" />
          </button>
        </div>
        {children}
      </div>
    </div>
  );
}

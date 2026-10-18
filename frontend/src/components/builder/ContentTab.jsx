import { useEffect, useState } from 'react';
import { builderApi } from '../../api/apps/builderApi.js';
import Spinner from '../shared/Spinner.jsx';

function Field({ value, onChange, label }) {
  if (typeof value === 'string') {
    const isLong = value.length > 80 || value.includes('\n');
    return (
      <div>
        {label && <label className="block text-xs font-medium text-theme-muted mb-1.5">{label}</label>}
        {isLong ? (
          <textarea
            rows={3}
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg outline-none focus:border-emerald-500 resize-none bg-background"
          />
        ) : (
          <input
            type="text"
            value={value}
            onChange={(e) => onChange(e.target.value)}
            className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg outline-none focus:border-emerald-500 bg-background"
          />
        )}
      </div>
    );
  }
  if (typeof value === 'boolean') {
    return (
      <label className="flex items-center gap-2 text-sm text-theme-text">
        <input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} />
        {label || 'Enabled'}
      </label>
    );
  }
  if (typeof value === 'number') {
    return (
      <div>
        {label && <label className="block text-xs font-medium text-theme-muted mb-1.5">{label}</label>}
        <input
          type="number"
          value={value}
          onChange={(e) => onChange(Number(e.target.value))}
          className="w-full px-3 py-2 text-sm border border-theme-border rounded-lg outline-none focus:border-emerald-500 bg-background"
        />
      </div>
    );
  }
  if (Array.isArray(value)) {
    const add = () => {
      const sample = value[0];
      let empty;
      if (typeof sample === 'string') empty = '';
      else if (sample && typeof sample === 'object') empty = Object.fromEntries(Object.keys(sample).map((k) => [k, '']));
      else empty = '';
      onChange([...value, empty]);
    };
    const remove = (i) => onChange(value.filter((_, idx) => idx !== i));
    return (
      <div className="space-y-3">
        {label && <label className="block text-xs font-medium text-theme-muted">{label}</label>}
        {value.map((item, i) => (
          <div key={i} className="border border-theme-border rounded-lg p-3 bg-background-alt space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-semibold text-theme-muted">#{i + 1}</span>
              <button type="button" onClick={() => remove(i)} className="text-xs text-red-500 hover:text-red-700">✕ Remove</button>
            </div>
            <Field value={item} onChange={(v) => onChange(value.map((x, idx) => (idx === i ? v : x)))} />
          </div>
        ))}
        <button type="button" onClick={add} className="text-xs font-semibold text-emerald-600 hover:text-emerald-700">
          + Add item
        </button>
      </div>
    );
  }
  if (value && typeof value === 'object') {
    return (
      <div className="space-y-3">
        {label && <label className="block text-xs font-medium text-theme-muted">{label}</label>}
        {Object.entries(value).map(([k, v]) => (
          <Field
            key={k}
            label={k.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}
            value={v}
            onChange={(nv) => onChange({ ...value, [k]: nv })}
          />
        ))}
      </div>
    );
  }
  return null;
}

function SectionEditor({ section, onChange }) {
  const update = (patch) => onChange({ ...section, data: { ...section.data, ...patch } });
  return (
    <div className="space-y-4">
      {Object.entries(section.data || {}).map(([key, value]) => (
        <Field
          key={key}
          label={key.replace(/([A-Z])/g, ' $1').replace(/^./, (c) => c.toUpperCase())}
          value={value}
          onChange={(nv) => update({ [key]: nv })}
        />
      ))}
    </div>
  );
}

export default function ContentTab({ siteId, onSaved }) {
  const [sections, setSections] = useState([]);
  const [activeIdx, setActiveIdx] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [aiPrompt, setAiPrompt] = useState('');
  const [aiLoading, setAiLoading] = useState(false);

  const load = () => {
    setLoading(true);
    builderApi
      .getContent(siteId)
      .then((res) => setSections(res?.data?.sections || []))
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load content'))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, [siteId]);

  const save = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await builderApi.updateContent(siteId, { sections });
      setSuccess('Content saved');
      setTimeout(() => setSuccess(null), 2500);
      if (onSaved) onSaved();
    } catch (err) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const aiEdit = async () => {
    if (!aiPrompt.trim() || aiPrompt.length < 5) return;
    setAiLoading(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await builderApi.aiEdit(siteId, aiPrompt);
      setSections(res?.data?.content?.sections || []);
      setSuccess('Updated by AI');
      setAiPrompt('');
      setTimeout(() => setSuccess(null), 3000);
      if (onSaved) onSaved();
    } catch (err) {
      setError(err?.response?.data?.message || 'AI edit failed');
    } finally {
      setAiLoading(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  const active = sections[activeIdx];

  return (
    <div className="space-y-4">
      <div className="bg-gradient-to-br from-emerald-50 to-white border border-emerald-100 rounded-2xl p-5">
        <div className="flex items-center gap-2 mb-3">
          <span className="text-lg">✨</span>
          <h3 className="text-sm font-bold text-theme-text">Refine with AI</h3>
        </div>
        <div className="flex gap-2">
          <input
            type="text"
            value={aiPrompt}
            onChange={(e) => setAiPrompt(e.target.value)}
            placeholder="e.g., Add a vegan section to the menu..."
            className="flex-1 px-3.5 py-2.5 text-sm border border-theme-border rounded-xl outline-none focus:border-emerald-500 bg-background"
            onKeyDown={(e) => e.key === 'Enter' && aiEdit()}
          />
          <button
            onClick={aiEdit}
            disabled={aiLoading || !aiPrompt.trim()}
            className="px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50 whitespace-nowrap"
          >
            {aiLoading ? 'Updating...' : 'Update'}
          </button>
        </div>
        <p className="text-xs text-theme-muted mt-2">Describe changes in plain English. AI will update your content.</p>
      </div>

      {error && <div className="p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">{error}</div>}
      {success && <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-100 text-sm text-emerald-700">✓ {success}</div>}

      <div className="grid grid-cols-1 md:grid-cols-[220px_1fr] gap-4">
        <div className="bg-background rounded-2xl border border-theme-border p-3 h-fit">
          <div className="text-[10px] font-bold text-theme-muted uppercase tracking-wider px-2 py-2">Sections</div>
          {sections.map((s, i) => (
            <button
              key={s.key}
              onClick={() => setActiveIdx(i)}
              className={`w-full text-left px-3 py-2 rounded-lg text-sm font-medium transition ${
                i === activeIdx ? 'bg-emerald-50 text-emerald-700' : 'text-theme-muted hover:bg-background-alt'
              }`}
            >
              {s.key.charAt(0).toUpperCase() + s.key.slice(1)}
            </button>
          ))}
        </div>

        <div className="bg-background rounded-2xl border border-theme-border p-6">
          {active && (
            <>
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-base font-bold text-theme-text">
                  {active.key.charAt(0).toUpperCase() + active.key.slice(1)}
                </h3>
                <button
                  onClick={save}
                  disabled={saving}
                  className="px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-xs font-semibold rounded-lg transition disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save all'}
                </button>
              </div>
              <SectionEditor
                section={active}
                onChange={(updated) => {
                  const next = [...sections];
                  next[activeIdx] = updated;
                  setSections(next);
                }}
              />
            </>
          )}
        </div>
      </div>
    </div>
  );
}

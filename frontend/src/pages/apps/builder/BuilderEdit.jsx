import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { builderApi } from '../../../api/apps/builderApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';
import ContentTab from '../../../components/builder/ContentTab.jsx';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/api$/, '');

const COLOR_PRESETS = [
  { name: 'Emerald', primary: '#10D9A0', secondary: '#0D1421' },
  { name: 'Blue', primary: '#3B82F6', secondary: '#1E293B' },
  { name: 'Violet', primary: '#8B5CF6', secondary: '#1F1B3A' },
  { name: 'Pink', primary: '#EC4899', secondary: '#4A0E2E' },
  { name: 'Orange', primary: '#F97316', secondary: '#431407' },
  { name: 'Red', primary: '#EF4444', secondary: '#450A0A' },
  { name: 'Navy', primary: '#1E3A8A', secondary: '#0F172A' },
  { name: 'Coffee', primary: '#4A2E1B', secondary: '#C87D55' },
];

const FONT_PRESETS = [
  { name: 'Modern', heading: 'Poppins, sans-serif', body: 'Inter, sans-serif', sample: 'Aa' },
  { name: 'Classic', heading: 'Inter, sans-serif', body: 'Inter, sans-serif', sample: 'Aa' },
  { name: 'Editorial', heading: '"Playfair Display", serif', body: 'Lora, serif', sample: 'Aa' },
  { name: 'Geometric', heading: '"Space Grotesk", sans-serif', body: 'Inter, sans-serif', sample: 'Aa' },
];

export default function BuilderEdit() {
  const { id } = useParams();
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [versions, setVersions] = useState([]);
  const [theme, setTheme] = useState(null);
  const [activeTab, setActiveTab] = useState('theme');
  const [device, setDevice] = useState('desktop');
  const [previewKey, setPreviewKey] = useState(Date.now());

  const loadSite = () => {
    builderApi
      .getSite(id)
      .then((res) => {
        const s = res?.data?.site;
        setSite(s);
        setTheme(s?.theme || {});
      })
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load site'))
      .finally(() => setLoading(false));
  };

  const loadVersions = () => {
    builderApi
      .listVersions(id)
      .then((res) => setVersions(res?.data?.versions || []))
      .catch(() => setVersions([]));
  };

  useEffect(() => {
    loadSite();
    loadVersions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id]);

  const refreshPreview = () => setPreviewKey(Date.now());

  const updateThemeColor = (key, value) => {
    setTheme((t) => ({ ...t, colors: { ...(t?.colors || {}), [key]: value } }));
    refreshPreview();
  };

  const applyPreset = (preset) => {
    setTheme((t) => ({
      ...t,
      colors: {
        ...(t?.colors || {}),
        primary: preset.primary,
        secondary: preset.secondary,
      },
    }));
    refreshPreview();
  };

  const applyFont = (font) => {
    setTheme((t) => ({ ...t, fonts: { heading: font.heading, body: font.body } }));
    refreshPreview();
  };

  const saveTheme = async () => {
    setSaving(true);
    setError(null);
    setSuccess(null);
    try {
      await builderApi.updateTheme(id, theme);
      setSuccess('Theme saved');
      refreshPreview();
      setTimeout(() => setSuccess(null), 2500);
    } catch (err) {
      setError(err?.response?.data?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  const generate = async () => {
    setGenerating(true);
    setError(null);
    setSuccess(null);
    try {
      const res = await builderApi.generate(id, 'Generated from builder UI');
      setSuccess(`Generated v${res?.data?.version}`);
      loadVersions();
      setTimeout(() => setSuccess(null), 3000);
    } catch (err) {
      setError(err?.response?.data?.message || 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  const download = async (version) => {
    try {
      const blob = await builderApi.download(id, version);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${site?.slug || 'site'}-v${version}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Download failed');
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;
  if (!site) return <div className="text-center py-20 text-red-600">Site not found</div>;

  const themeColors = theme?.colors || {};
  const themeFonts = theme?.fonts || {};
  const previewUrl = `${API_BASE}/api/public/preview/${site.slug}?v=${previewKey}`;
  const sectionKeys = site.sections || [];

  const deviceWidths = { desktop: '100%', tablet: '768px', mobile: '390px' };

  return (
    <div className="h-[calc(100vh-64px)] flex flex-col">
      {/* ── Top bar ── */}
      <div className="flex items-center justify-between gap-4 px-6 py-4 border-b border-theme-border bg-background flex-shrink-0">
        <div className="flex items-center gap-4 min-w-0">
          <Link to="/dashboard/builder" className="text-sm text-theme-muted hover:text-theme-text flex-shrink-0">
            ← Sites
          </Link>
          <div className="min-w-0">
            <h1 className="text-lg font-bold text-theme-text truncate">{site.name}</h1>
            <p className="text-xs text-theme-muted truncate">/{site.slug}</p>
          </div>
        </div>

        <div className="flex items-center gap-2 flex-shrink-0">
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2 text-sm font-medium text-theme-text border border-theme-border rounded-xl hover:border-theme-border transition"
          >
            ↗ Open
          </a>
          <button
            onClick={generate}
            disabled={generating}
            className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50"
          >
            {generating ? 'Generating...' : '⚡ Generate'}
          </button>
        </div>
      </div>

      {/* ── Alerts ── */}
      {error && (
        <div className="px-6 py-2 bg-red-50 border-b border-red-100 text-sm text-red-700">{error}</div>
      )}
      {success && (
        <div className="px-6 py-2 bg-emerald-50 border-b border-emerald-100 text-sm text-emerald-700">✓ {success}</div>
      )}

      {/* ── Two-column layout ── */}
      <div className="flex-1 flex overflow-hidden">

        {/* ── Left: Editor ── */}
        <div className="w-[42%] min-w-[420px] max-w-[600px] flex flex-col border-r border-theme-border bg-background">
          {/* Tabs */}
          <div className="flex border-b border-theme-border flex-shrink-0">
            {[
              { key: 'theme', label: '🎨 Theme' },
              { key: 'content', label: '✏️ Content' },
            ].map((tab) => (
              <button
                key={tab.key}
                onClick={() => setActiveTab(tab.key)}
                className={`px-5 py-3 text-sm font-semibold transition ${
                  activeTab === tab.key
                    ? 'text-emerald-600 border-b-2 border-emerald-500 -mb-px'
                    : 'text-theme-muted hover:text-theme-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Editor content */}
          <div className="flex-1 overflow-y-auto p-6">
            {activeTab === 'theme' && (
              <div className="space-y-8">

                {/* Section map */}
                <div>
                  <div className="text-xs font-semibold text-theme-muted uppercase tracking-wider mb-3">
                    Sections ({sectionKeys.length})
                  </div>
                  <div className="flex flex-wrap gap-1.5">
                    {sectionKeys.map((key) => (
                      <span
                        key={key}
                        className="text-xs px-2.5 py-1 rounded-full bg-background-alt text-theme-muted font-medium"
                      >
                        {key}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Color presets */}
                <div>
                  <div className="text-xs font-semibold text-theme-muted uppercase tracking-wider mb-3">
                    Color presets
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {COLOR_PRESETS.map((preset) => {
                      const isActive = themeColors.primary === preset.primary;
                      return (
                        <button
                          key={preset.name}
                          onClick={() => applyPreset(preset)}
                          className={`flex items-center gap-2 px-3 py-2 rounded-xl border-2 transition ${
                            isActive
                              ? 'border-secondary bg-background-alt'
                              : 'border-theme-border hover:border-theme-border'
                          }`}
                        >
                          <span
                            className="w-5 h-5 rounded-full border-2 border-white shadow-sm"
                            style={{ background: preset.primary }}
                          />
                          <span className="text-xs font-medium text-theme-text">{preset.name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom colors */}
                <div>
                  <div className="text-xs font-semibold text-theme-muted uppercase tracking-wider mb-3">
                    Custom colors
                  </div>
                  <div className="space-y-2">
                    {[
                      { key: 'primary', label: 'Primary' },
                      { key: 'secondary', label: 'Secondary' },
                      { key: 'background', label: 'Background' },
                      { key: 'text', label: 'Text' },
                      { key: 'textMuted', label: 'Text muted' },
                      { key: 'border', label: 'Border' },
                    ].map((c) => (
                      <div
                        key={c.key}
                        className="flex items-center gap-3 px-3 py-2 border border-theme-border rounded-xl hover:border-theme-border transition"
                      >
                        <input
                          type="color"
                          value={themeColors[c.key] || '#000000'}
                          onChange={(e) => updateThemeColor(c.key, e.target.value)}
                          className="w-8 h-8 rounded-lg border-0 cursor-pointer flex-shrink-0"
                          style={{ padding: 0 }}
                        />
                        <div className="w-24 text-sm font-medium text-theme-text">{c.label}</div>
                        <input
                          type="text"
                          value={themeColors[c.key] || ''}
                          onChange={(e) => updateThemeColor(c.key, e.target.value)}
                          className="flex-1 px-2 py-1 text-xs font-mono text-theme-muted bg-transparent border-0 outline-none"
                        />
                      </div>
                    ))}
                  </div>
                </div>

                {/* Fonts */}
                <div>
                  <div className="text-xs font-semibold text-theme-muted uppercase tracking-wider mb-3">
                    Fonts
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {FONT_PRESETS.map((f) => {
                      const isActive = themeFonts.heading === f.heading;
                      return (
                        <button
                          key={f.name}
                          onClick={() => applyFont(f)}
                          className={`p-3 rounded-xl border-2 text-left transition ${
                            isActive
                              ? 'border-emerald-500 bg-emerald-50/50'
                              : 'border-theme-border hover:border-theme-border'
                          }`}
                        >
                          <div
                            className="text-2xl font-bold text-theme-text mb-1"
                            style={{ fontFamily: f.heading }}
                          >
                            {f.sample}
                          </div>
                          <div className="text-xs font-semibold text-theme-text">{f.name}</div>
                          <div className="text-[10px] text-theme-muted truncate">
                            {f.heading.split(',')[0].replace(/"/g, '')}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Save button */}
                <button
                  onClick={saveTheme}
                  disabled={saving}
                  className="w-full py-3 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition disabled:opacity-50"
                >
                  {saving ? 'Saving...' : 'Save theme'}
                </button>
              </div>
            )}

            {activeTab === 'content' && (
              <ContentTab siteId={id} onSaved={() => { loadSite(); refreshPreview(); }} />
            )}
          </div>
        </div>

        {/* ── Right: Live preview ── */}
        <div className="flex-1 flex flex-col bg-background-alt">
          {/* Preview toolbar */}
          <div className="flex items-center justify-between px-4 py-3 border-b border-theme-border bg-background flex-shrink-0">
            <div className="flex items-center gap-1 bg-background-alt rounded-xl p-1">
              {[
                { key: 'desktop', label: '🖥 Desktop' },
                { key: 'tablet', label: '📱 Tablet' },
                { key: 'mobile', label: '📱 Mobile' },
              ].map((d) => (
                <button
                  key={d.key}
                  onClick={() => setDevice(d.key)}
                  className={`px-3 py-1.5 text-xs font-semibold rounded-lg transition ${
                    device === d.key ? 'bg-background text-theme-text shadow-sm' : 'text-theme-muted hover:text-theme-text'
                  }`}
                >
                  {d.label}
                </button>
              ))}
            </div>
            <button
              onClick={refreshPreview}
              className="text-xs font-semibold text-theme-muted hover:text-theme-text transition"
            >
              ↻ Refresh
            </button>
          </div>

          {/* Preview iframe */}
          <div className="flex-1 overflow-auto flex justify-center p-6">
            <div
              className="bg-background rounded-2xl shadow-xl overflow-hidden transition-all"
              style={{
                width: deviceWidths[device],
                maxWidth: '100%',
                height: '100%',
                minHeight: 500,
              }}
            >
              <iframe
                key={previewKey}
                src={previewUrl}
                title="Preview"
                className="w-full h-full border-0"
                sandbox="allow-same-origin allow-scripts allow-forms"
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState, useRef } from 'react';
import { useTranslation } from 'react-i18next';
import { useLanguage } from '../../context/LanguageContext.jsx';
import {
  Save, Upload, Eye, Plus, Trash2, ExternalLink, Check, X,
  Image as ImageIcon, Sparkles, ChevronDown, ChevronRight,
} from 'lucide-react';
import { contentApi } from '../../api/contentApi.js';
import { uploadApi } from '../../api/uploadApi.js';
import Spinner from '../../components/shared/Spinner.jsx';

// ─── Generic Form Components ───
function Field({ label, value, onChange, placeholder = '', multiline = false }) {
  const Cmp = multiline ? 'textarea' : 'input';
  return (
    <div>
      <label className="block text-xs font-semibold text-theme-muted mb-1.5">{label}</label>
      <Cmp
        value={value || ''}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        rows={multiline ? 3 : undefined}
        className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
      />
    </div>
  );
}

function Section({ title, icon: Icon, children, defaultOpen = false }) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div className="border border-theme-border rounded-xl overflow-hidden bg-background">
      <button
        onClick={() => setOpen((s) => !s)}
        className="w-full flex items-center justify-between px-4 py-3 bg-background-alt hover:bg-background-alt transition"
      >
        <div className="flex items-center gap-2">
          {Icon && <Icon className="w-4 h-4 text-theme-muted" />}
          <span className="text-sm font-semibold text-theme-text">{title}</span>
        </div>
        {open ? <ChevronDown className="w-4 h-4 text-theme-muted" /> : <ChevronRight className="w-4 h-4 text-theme-muted" />}
      </button>
      {open && <div className="p-4 space-y-4">{children}</div>}
    </div>
  );
}

// ─── Logo Upload ───
function LogoUpload({ currentUrl, currentEmoji, onUrlChange, onEmojiChange }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const pick = () => inputRef.current?.click();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (file.size > 3 * 1024 * 1024) return alert(t('adminContent.max3mb'));

    setUploading(true);
    try {
      const res = await uploadApi.uploadTenantLogo(file);
      const url = res?.data?.logoUrl || res?.logoUrl;
      if (url) onUrlChange(url);
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || t('adminContent.uploadFailed'));
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-theme-muted">{t('adminContent.logo')}</label>
      <div className="flex items-start gap-4">
        <div className="w-16 h-16 rounded-xl bg-background-alt flex items-center justify-center overflow-hidden border border-theme-border flex-shrink-0">
          {currentUrl ? (
            <img src={currentUrl} alt="logo" className="w-full h-full object-contain p-1" />
          ) : (
            <span className="text-2xl">{currentEmoji || '🚀'}</span>
          )}
        </div>
        <div className="flex-1 space-y-2">
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={pick}
              disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold border border-theme-border rounded-lg hover:border-secondary transition disabled:opacity-50"
            >
              <Upload className="w-3.5 h-3.5" />
              {uploading ? t('adminContent.uploading') : t('adminContent.uploadImage')}
            </button>
            {currentUrl && (
              <button
                type="button"
                onClick={() => onUrlChange('')}
                className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold text-red-600 hover:text-red-800"
              >
                <Trash2 className="w-3.5 h-3.5" />
                {t('adminContent.remove')}
              </button>
            )}
          </div>
          <input
            ref={inputRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFile}
          />
          <div className="flex items-center gap-2">
            <span className="text-xs text-theme-muted">{t('adminContent.orUseEmoji')}</span>
            <input
              value={currentEmoji || ''}
              onChange={(e) => onEmojiChange(e.target.value)}
              placeholder="🚀"
              maxLength={4}
              className="w-16 px-2 py-1 border border-theme-border rounded text-center text-sm focus:border-secondary outline-none"
            />
          </div>
        </div>
      </div>
    </div>
  );
}

// ─── Color Picker Field ───
function ColorField({ label, value, onChange }) {
  const colorValue = value || '#000000';
  return (
    <div>
      <label className="block text-xs font-semibold text-theme-muted mb-1.5">{label}</label>
      <div className="flex items-center gap-2">
        <input
          type="color"
          value={colorValue}
          onChange={(e) => onChange(e.target.value)}
          className="w-10 h-9 rounded-lg border border-theme-border cursor-pointer"
        />
        <input
          type="text"
          value={value || ''}
          onChange={(e) => onChange(e.target.value)}
          placeholder="#000000"
          className="flex-1 px-3 py-2 border border-theme-border rounded-lg text-sm font-mono focus:border-secondary outline-none"
        />
      </div>
    </div>
  );
}

// ─── Hero Background Image Upload ───
function HeroImageUpload({ currentUrl, onChange }) {
  const { t } = useTranslation();
  const inputRef = useRef(null);
  const [uploading, setUploading] = useState(false);

  const pick = () => inputRef.current?.click();

  const handleFile = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) return;
    if (file.size > 5 * 1024 * 1024) return alert(t('adminContent.max5mbSize'));

    setUploading(true);
    try {
      const res = await uploadApi.uploadTenantLogo(file);
      const url = res?.data?.logoUrl || res?.logoUrl;
      if (url) onChange(url);
    } catch (err) {
      alert(err?.response?.data?.message || err?.message || 'Upload failed');
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-3">
      <label className="block text-xs font-semibold text-theme-muted">
        {t('adminContent.backgroundImage')}
        <span className="ml-2 text-[10px] font-normal text-theme-muted">{t('adminContent.bgHint')}</span>
      </label>
      {currentUrl ? (
        <div className="relative rounded-xl overflow-hidden border border-theme-border">
          <img src={currentUrl} alt="hero bg" className="w-full h-32 object-cover" />
          <div className="absolute top-2 right-2 flex gap-1">
            <button
              type="button"
              onClick={pick}
              disabled={uploading}
              className="p-1.5 bg-background/90 hover:bg-background rounded-lg shadow text-theme-text"
              title="Replace"
            >
              <Upload className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onChange('')}
              className="p-1.5 bg-background/90 hover:bg-background rounded-lg shadow text-red-600"
              title="Remove"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={pick}
          disabled={uploading}
          className="w-full py-8 border-2 border-dashed border-theme-border hover:border-secondary rounded-xl transition flex flex-col items-center gap-2 text-theme-muted hover:text-theme-text disabled:opacity-50"
        >
          <ImageIcon className="w-6 h-6" />
          <span className="text-xs font-semibold">
            {uploading ? t('adminContent.uploading') : t('adminContent.clickToUpload')}
          </span>
          <span className="text-[10px] text-theme-muted">{t('adminContent.max5mb')}</span>
        </button>
      )}
      <input
        ref={inputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={handleFile}
      />
    </div>
  );
}

// ─── Main Component ───
export default function AdminContent() {
  const { t } = useTranslation();
  const [pages, setPages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeKey, setActiveKey] = useState(null);
  const [content, setContent] = useState(null);
  const [draft, setDraft] = useState({});
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [toast, setToast] = useState(null);
  const { locale } = useLanguage();

  const loadPages = () => {
    contentApi.list(locale)
      .then((res) => setPages(res?.data?.items || []))
      .catch(() => setPages([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { loadPages(); }, [locale]);
  useEffect(() => { if (activeKey) loadPage(activeKey); }, [locale]);

  const loadPage = async (key) => {
    setActiveKey(key);
    try {
      const res = await contentApi.get(key, locale);
      // Handle double-wrapped response: { success, message, data: { key, draft, ... } }
      const payload = res?.data?.draft !== undefined ? res.data : res;
      setContent(payload);
      setDraft(payload?.draft || {});
    } catch (err) {
      alert('Failed to load: ' + (err?.response?.data?.message || err.message));
    }
  };

  const flash = (msg, isError = false) => {
    setToast({ msg, isError });
    setTimeout(() => setToast(null), 2500);
  };

  // Update a nested field in draft
  const set = (path, value) => {
    setDraft((d) => {
      const copy = JSON.parse(JSON.stringify(d));
      const parts = path.split('.');
      let cur = copy;
      for (let i = 0; i < parts.length - 1; i++) {
        if (!cur[parts[i]]) cur[parts[i]] = {};
        cur = cur[parts[i]];
      }
      cur[parts[parts.length - 1]] = value;
      return copy;
    });
  };

  const handleSave = async () => {
    if (!activeKey) return;
    setSaving(true);
    try {
      await contentApi.updateDraft(activeKey, draft, locale);
      flash(t('adminContent.savedDraft'));
      loadPages();
    } catch (err) {
      flash(err?.response?.data?.message || t('adminContent.saveFailed'), true);
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!activeKey) return;
    if (!window.confirm(t('adminContent.publishConfirm'))) return;
    setPublishing(true);
    try {
      await contentApi.updateDraft(activeKey, draft, locale);
      await contentApi.publish(activeKey, locale);
      flash(t('adminContent.published'));
      loadPages();
      loadPage(activeKey);
    } catch (err) {
      flash(err?.response?.data?.message || t('adminContent.publishFailed'), true);
    } finally {
      setPublishing(false);
    }
  };

  // Nav links helpers
  const navLinks = draft.nav?.links || [];
  const setNavLinks = (links) => set('nav.links', links);
  const addNavLink = () => setNavLinks([...navLinks, { label: '', href: '#' }]);
  const updateNavLink = (i, k, v) => {
    const updated = [...navLinks];
    updated[i] = { ...updated[i], [k]: v };
    setNavLinks(updated);
  };
  const removeNavLink = (i) => setNavLinks(navLinks.filter((_, idx) => idx !== i));

  // Features helpers
  const features = draft.features?.items || [];
  const setFeatures = (items) => set('features.items', items);
  const addFeature = () => setFeatures([...features, { icon: '⭐', title: '', description: '' }]);
  const updateFeature = (i, k, v) => {
    const updated = [...features];
    updated[i] = { ...updated[i], [k]: v };
    setFeatures(updated);
  };
  const removeFeature = (i) => setFeatures(features.filter((_, idx) => idx !== i));

  // FAQ helpers
  const faqs = draft.faq?.items || [];
  const setFaqs = (items) => set('faq.items', items);
  const addFaq = () => setFaqs([...faqs, { q: '', a: '' }]);
  const updateFaq = (i, k, v) => {
    const updated = [...faqs];
    updated[i] = { ...updated[i], [k]: v };
    setFaqs(updated);
  };
  const removeFaq = (i) => setFaqs(faqs.filter((_, idx) => idx !== i));

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">{t('adminContent.title')}</h1>
          <p className="text-sm text-theme-muted">{t('adminContent.subtitle')}</p>
        </div>
        {activeKey && (
          <div className="flex items-center gap-2">
            <button
              onClick={handleSave}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold text-theme-text border border-theme-border rounded-lg hover:border-secondary transition disabled:opacity-50"
            >
              <Save className="w-3.5 h-3.5" />
              {saving ? t('adminContent.saving') : t('adminContent.saveDraft')}
            </button>
            <button
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 px-4 py-2 text-xs font-semibold bg-secondary hover:bg-secondary/90 text-white rounded-lg transition disabled:opacity-50"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              {publishing ? t('adminContent.publishing') : t('adminContent.publish')}
            </button>
          </div>
        )}
      </div>

      {toast && (
        <div className={`p-3 rounded-lg text-sm ${toast.isError ? 'bg-red-50 text-red-700 border border-red-200' : 'bg-emerald-50 text-emerald-700 border border-emerald-200'}`}>
          {toast.msg}
        </div>
      )}

      {/* Layout */}
      <div className="grid grid-cols-1 md:grid-cols-[240px_1fr] gap-4">
        {/* Sidebar */}
        <div className="bg-background rounded-2xl border border-theme-border p-3 h-fit md:sticky md:top-4">
          <div className="text-[10px] font-bold text-theme-muted uppercase tracking-wider px-2 py-2">
            {t('adminContent.pages', { count: pages.length })}
          </div>
          {pages.map((p) => (
            <button
              key={p.key}
              onClick={() => loadPage(p.key)}
              className={`w-full text-left px-3 py-2.5 rounded-lg text-sm font-medium transition ${
                activeKey === p.key ? 'bg-emerald-50 text-emerald-700' : 'text-theme-muted hover:bg-background-alt'
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="truncate capitalize">{p.key}</span>
                {p.isPublished && <span className="w-2 h-2 rounded-full bg-emerald-500" />}
              </div>
              <div className="text-[10px] text-theme-muted mt-0.5">v{p.version}</div>
            </button>
          ))}
        </div>

        {/* Main editor */}
        <div>
          {!activeKey ? (
            <div className="bg-background rounded-2xl border border-theme-border p-20 text-center">
              <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-background-alt flex items-center justify-center">
                <Sparkles className="w-8 h-8 text-theme-muted" />
              </div>
              <p className="text-sm font-semibold text-theme-text mb-1">{t('adminContent.selectPage')}</p>
              <p className="text-xs text-theme-muted">{t('adminContent.selectPageHint')}</p>
            </div>
          ) : (
            <div className="space-y-4">
              {/* ─── THEME EDITOR ─── */}
              {activeKey === 'theme' && (
                <>
                  <Section title={t('adminContent.colors')} defaultOpen>
                    <div className="grid grid-cols-2 gap-4">
                      <ColorField label={t('adminContent.primary')} value={draft.colors?.primary} onChange={(v) => set('colors.primary', v)} />
                      <ColorField label={t('adminContent.primaryHover')} value={draft.colors?.primaryHover} onChange={(v) => set('colors.primaryHover', v)} />
                      <ColorField label={t('adminContent.secondary')} value={draft.colors?.secondary} onChange={(v) => set('colors.secondary', v)} />
                      <ColorField label={t('adminContent.accent')} value={draft.colors?.accent} onChange={(v) => set('colors.accent', v)} />
                      <ColorField label={t('adminContent.background')} value={draft.colors?.background} onChange={(v) => set('colors.background', v)} />
                      <ColorField label={t('adminContent.backgroundAlt')} value={draft.colors?.backgroundAlt} onChange={(v) => set('colors.backgroundAlt', v)} />
                      <ColorField label={t('adminContent.text')} value={draft.colors?.text} onChange={(v) => set('colors.text', v)} />
                      <ColorField label={t('adminContent.textMuted')} value={draft.colors?.textMuted} onChange={(v) => set('colors.textMuted', v)} />
                      <ColorField label={t('adminContent.border')} value={draft.colors?.border} onChange={(v) => set('colors.border', v)} />
                    </div>
                  </Section>

                  <Section title={t('adminContent.typography')}>
                    <Field label={t('adminContent.headingFont')} value={draft.fonts?.heading} onChange={(v) => set('fonts.heading', v)} placeholder="Poppins, sans-serif" />
                    <Field label={t('adminContent.bodyFont')} value={draft.fonts?.body} onChange={(v) => set('fonts.body', v)} placeholder="Inter, sans-serif" />
                  </Section>

                  <Section title={t('adminContent.layout')}>
                    <Field label={t('adminContent.borderRadius')} value={draft.radius} onChange={(v) => set('radius', v)} placeholder="12px" />
                    <Field label={t('adminContent.spacing')} value={draft.spacing} onChange={(v) => set('spacing', v)} placeholder="normal" />
                    <Field label={t('adminContent.mode')} value={draft.mode} onChange={(v) => set('mode', v)} placeholder="light" />
                  </Section>
                </>
              )}

              {/* ─── HOMEPAGE EDITOR ─── */}
              {activeKey === 'homepage' && (
                <>
              {/* Brand */}
              <Section title={t('adminContent.brand')} icon={Sparkles} defaultOpen>
                <LogoUpload
                  currentUrl={draft.brand?.logo}
                  currentEmoji={draft.brand?.logoEmoji}
                  onUrlChange={async (v) => {
                    set('brand.logo', v);
                    const newDraft = JSON.parse(JSON.stringify(draft));
                    if (!newDraft.brand) newDraft.brand = {};
                    newDraft.brand.logo = v;
                    try {
                      await contentApi.updateDraft(activeKey, newDraft, locale);
                      flash(v ? t('adminContent.logoUploaded') : t('adminContent.logoRemoved'));
                    } catch (err) {
                      flash(t('adminContent.logoFailed'), true);
                    }
                  }}
                  onEmojiChange={(v) => set('brand.logoEmoji', v)}
                />
                <div className="grid grid-cols-2 gap-4">
                  <Field label={t('adminContent.name')} value={draft.brand?.name} onChange={(v) => set('brand.name', v)} placeholder="AscentIQ" />
                  <Field label={t('adminContent.shortName')} value={draft.brand?.shortName} onChange={(v) => set('brand.shortName', v)} placeholder="AscentIQ" />
                </div>
                <Field label={t('adminContent.tagline')} value={draft.brand?.tagline} onChange={(v) => set('brand.tagline', v)} placeholder="Complete IT Hub Solution" />
              </Section>

              {/* Nav */}
              <Section title={t('adminContent.navigationLinks')}>
                {navLinks.map((link, i) => (
                  <div key={i} className="flex items-center gap-2">
                    <input
                      value={link.label}
                      onChange={(e) => updateNavLink(i, 'label', e.target.value)}
                      placeholder={t('adminContent.label')}
                      className="flex-1 px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
                    />
                    <input
                      value={link.href}
                      onChange={(e) => updateNavLink(i, 'href', e.target.value)}
                      placeholder="#section"
                      className="flex-1 px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
                    />
                    <button onClick={() => removeNavLink(i)} className="text-red-500 hover:text-red-700 p-2">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button onClick={addNavLink} className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800">
                  <Plus className="w-3.5 h-3.5" />
                  {t('adminContent.addLink')}
                </button>
              </Section>

              {/* Hero */}
              <Section title={t('adminContent.hero')}>
                <HeroImageUpload
                  currentUrl={draft.hero?.slides?.[0]?.backgroundImage}
                  onChange={async (v) => {
                    set('hero.slides.0.backgroundImage', v);
                    const newDraft = JSON.parse(JSON.stringify(draft));
                    if (!newDraft.hero) newDraft.hero = {};
                    if (!newDraft.hero.slides) newDraft.hero.slides = [{}];
                    if (!newDraft.hero.slides[0]) newDraft.hero.slides[0] = {};
                    newDraft.hero.slides[0].backgroundImage = v;
                    try {
                      await contentApi.updateDraft(activeKey, newDraft, locale);
                      flash(v ? t('adminContent.heroSaved') : t('adminContent.heroRemoved'));
                    } catch (err) {
                      flash(t('adminContent.heroFailed'), true);
                    }
                  }}
                />
                <Field label={t('adminContent.titleLabel')} value={draft.hero?.slides?.[0]?.title} onChange={(v) => set('hero.slides.0.title', v)} multiline />
                <Field label={t('adminContent.subtitleLabel')} value={draft.hero?.slides?.[0]?.subtitle} onChange={(v) => set('hero.slides.0.subtitle', v)} multiline />
                <div className="grid grid-cols-2 gap-4">
                  <Field label={t('adminContent.primaryCtaLabel')} value={draft.hero?.slides?.[0]?.cta?.label} onChange={(v) => set('hero.slides.0.cta.label', v)} />
                  <Field label={t('adminContent.primaryCtaLink')} value={draft.hero?.slides?.[0]?.cta?.href} onChange={(v) => set('hero.slides.0.cta.href', v)} />
                </div>
              </Section>

              {/* About */}
              <Section title={t('adminContent.about')}>
                <Field label={t('adminContent.tag')} value={draft.about?.tag} onChange={(v) => set('about.tag', v)} />
                <Field label={t('adminContent.titleLabel')} value={draft.about?.title} onChange={(v) => set('about.title', v)} />
              </Section>

              {/* Features */}
              <Section title={t('adminContent.features')}>
                {features.map((f, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 bg-background-alt rounded-lg">
                    <input
                      value={f.icon}
                      onChange={(e) => updateFeature(i, 'icon', e.target.value)}
                      placeholder="🌐"
                      maxLength={4}
                      className="w-14 px-2 py-2 border border-theme-border rounded-lg text-center text-sm focus:border-secondary outline-none"
                    />
                    <div className="flex-1 space-y-2">
                      <input
                        value={f.title}
                        onChange={(e) => updateFeature(i, 'title', e.target.value)}
                        placeholder={t('adminContent.featureTitle')}
                        className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
                      />
                      <input
                        value={f.description}
                        onChange={(e) => updateFeature(i, 'description', e.target.value)}
                        placeholder={t('adminContent.description')}
                        className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
                      />
                    </div>
                    <button onClick={() => removeFeature(i)} className="text-red-500 hover:text-red-700 p-2">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button onClick={addFeature} className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800">
                  <Plus className="w-3.5 h-3.5" />
                  {t('adminContent.addFeature')}
                </button>
              </Section>

              {/* FAQ */}
              <Section title={t('adminContent.faq')}>
                {faqs.map((f, i) => (
                  <div key={i} className="flex items-start gap-2 p-3 bg-background-alt rounded-lg">
                    <div className="flex-1 space-y-2">
                      <input
                        value={f.q}
                        onChange={(e) => updateFaq(i, 'q', e.target.value)}
                        placeholder={t('adminContent.question')}
                        className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none font-semibold"
                      />
                      <textarea
                        value={f.a}
                        onChange={(e) => updateFaq(i, 'a', e.target.value)}
                        placeholder={t('adminContent.answer')}
                        rows={2}
                        className="w-full px-3 py-2 border border-theme-border rounded-lg text-sm focus:border-secondary outline-none"
                      />
                    </div>
                    <button onClick={() => removeFaq(i)} className="text-red-500 hover:text-red-700 p-2">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
                <button onClick={addFaq} className="inline-flex items-center gap-1.5 text-xs font-semibold text-blue-600 hover:text-blue-800">
                  <Plus className="w-3.5 h-3.5" />
                  {t('adminContent.addFaq')}
                </button>
              </Section>

              {/* Contact */}
              <Section title={t('adminContent.contact')}>
                <Field label={t('adminContent.tag')} value={draft.contact?.tag} onChange={(v) => set('contact.tag', v)} />
                <Field label={t('adminContent.titleLabel')} value={draft.contact?.title} onChange={(v) => set('contact.title', v)} />
                <Field label={t('adminContent.ctaText')} value={draft.contact?.ctaText} onChange={(v) => set('contact.ctaText', v)} multiline />
                <div className="grid grid-cols-2 gap-4">
                  <Field label={t('adminContent.email')} value={draft.contact?.details?.email} onChange={(v) => set('contact.details.email', v)} />
                  <Field label={t('adminContent.phone')} value={draft.contact?.details?.phone} onChange={(v) => set('contact.details.phone', v)} />
                </div>
                <Field label={t('adminContent.address')} value={draft.contact?.details?.address} onChange={(v) => set('contact.details.address', v)} />
              </Section>

              {/* Footer */}
              <Section title={t('adminContent.footer')}>
                <Field label={t('adminContent.copyright')} value={draft.footer?.copyright} onChange={(v) => set('footer.copyright', v)} />
              </Section>
                </>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

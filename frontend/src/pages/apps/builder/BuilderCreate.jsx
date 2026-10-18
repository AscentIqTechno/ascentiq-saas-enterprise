import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { builderApi } from '../../../api/apps/builderApi.js';

const SUGGESTIONS = [
  { icon: '☕', label: 'Coffee shop', prompt: 'A cozy coffee shop called Bean & Brew with our signature espresso drinks, daily pastry selection, opening hours, and customer testimonials. Warm brown and cream colors, elegant serif typography.' },
  { icon: '🚀', label: 'SaaS landing', prompt: 'A modern SaaS landing page for a project management tool called Flowbase. Include features grid, pricing tiers (Free, Pro, Business), customer testimonials, FAQ, and a strong call to action. Modern indigo and white palette, clean sans-serif.' },
  { icon: '🎨', label: 'Portfolio', prompt: 'A minimalist personal portfolio for a freelance UI/UX designer named Maya Chen. Showcase case studies, services offered, and a contact form. Soft pastel colors, elegant and clean.' },
  { icon: '🍽️', label: 'Restaurant', prompt: 'An upscale Italian restaurant called Bella Vista with signature pasta dishes, wine selection, daily specials, and reservation info. Warm terracotta and cream colors, elegant serif typography.' },
  { icon: '💪', label: 'Fitness', prompt: 'A personal training studio called Iron Peak. Include training programs, membership pricing, client success stories, and a booking form. Bold black and electric orange colors, strong sans-serif typography.' },
  { icon: '📝', label: 'Blog', prompt: 'A personal blog about technology and design called The Daily Note. Clean, minimal, with recent posts and an about section. Warm white background, editorial serif typography.' },
];

const FRAMEWORKS = [
  {
    key: 'react-vite',
    name: 'React.js',
    subtitle: 'Vite',
    description: 'Fast, modern single-page app',
    icon: '⚛️',
    color: '#61DAFB',
    badge: 'Recommended',
    disabled: false,
  },
  {
    key: 'next-app',
    name: 'Next.js',
    subtitle: 'App Router',
    description: 'SSR, SEO-friendly, hybrid',
    icon: '▲',
    color: '#000000',
    badge: 'Coming soon',
    disabled: true,
  },
];

export default function BuilderCreate() {
  const navigate = useNavigate();
  const [prompt, setPrompt] = useState('');
  const [framework, setFramework] = useState('react-vite');
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState(null);

  const handleCreate = async () => {
    if (!prompt.trim() || prompt.length < 10) {
      setError('Please describe your site in at least 10 characters.');
      return;
    }
    setCreating(true);
    setError(null);
    try {
      const res = await builderApi.aiGenerate({ prompt, framework, create: true });
      const siteId = res?.data?.site?._id;
      if (siteId) navigate(`/dashboard/builder/${siteId}`);
      else throw new Error('No site ID returned');
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed to create site');
      setCreating(false);
    }
  };

  const handleKeyDown = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleCreate();
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex flex-col">
      <div className="p-6">
        <Link
          to="/dashboard/builder"
          className="inline-flex items-center gap-1.5 text-sm text-theme-muted hover:text-theme-text transition"
        >
          ← Back to sites
        </Link>
      </div>

      <div className="flex-1 flex flex-col items-center justify-center px-6 pb-20">
        <div className="w-full max-w-3xl">

          {/* Header */}
          <div className="text-center mb-10">
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100 text-emerald-700 text-xs font-semibold mb-6">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Powered by AscentIQ AI
            </div>
            <h1 className="text-5xl md:text-6xl font-black tracking-tight text-theme-text leading-[1.05] mb-4">
              Create a website
            </h1>
            <p className="text-lg text-theme-muted max-w-xl mx-auto">
              Describe it in a sentence. AI will design it, write it, and build the code.
            </p>
          </div>

          {/* Framework selector */}
          <div className="mb-8">
            <div className="text-xs font-semibold text-theme-muted uppercase tracking-widest mb-3 text-center">
              Choose your stack
            </div>
            <div className="grid grid-cols-2 gap-3 max-w-xl mx-auto">
              {FRAMEWORKS.map((fw) => {
                const isActive = framework === fw.key;
                return (
                  <button
                    key={fw.key}
                    onClick={() => !fw.disabled && setFramework(fw.key)}
                    disabled={fw.disabled}
                    className={`relative text-left p-4 rounded-2xl border-2 transition-all ${
                      isActive
                        ? 'border-emerald-500 bg-emerald-50/40 shadow-md shadow-emerald-100'
                        : fw.disabled
                        ? 'border-theme-border bg-background-alt opacity-60 cursor-not-allowed'
                        : 'border-theme-border hover:border-theme-border bg-background hover:shadow-md'
                    }`}
                  >
                    {isActive && (
                      <span className="absolute top-3 right-3 w-5 h-5 rounded-full bg-emerald-500 flex items-center justify-center text-white text-[10px] font-bold">
                        ✓
                      </span>
                    )}
                    <div className="flex items-center gap-2.5 mb-2">
                      <span className="text-2xl" style={{ color: fw.color }}>{fw.icon}</span>
                      <div>
                        <div className="text-sm font-bold text-theme-text leading-tight">{fw.name}</div>
                        <div className="text-[10px] text-theme-muted">{fw.subtitle}</div>
                      </div>
                    </div>
                    <p className="text-xs text-theme-muted mb-2 leading-snug">{fw.description}</p>
                    <span
                      className={`inline-block text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full ${
                        fw.disabled ? 'bg-background-alt text-theme-muted' : 'bg-emerald-100 text-emerald-700'
                      }`}
                    >
                      {fw.badge}
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Prompt box */}
          <div className="relative">
            <div
              className={`relative bg-background rounded-3xl border-2 transition-all ${
                creating
                  ? 'border-emerald-300 shadow-xl shadow-emerald-100'
                  : 'border-theme-border focus-within:border-emerald-400 focus-within:shadow-xl focus-within:shadow-emerald-100/50'
              }`}
            >
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                onKeyDown={handleKeyDown}
                placeholder="A cozy coffee shop with menu, hours, testimonials, and warm brown colors..."
                rows={5}
                disabled={creating}
                className="w-full px-6 py-5 text-base text-theme-text placeholder-gray-400 bg-transparent border-0 outline-none resize-none rounded-3xl disabled:opacity-60"
                autoFocus
              />

              <div className="flex items-center justify-between px-6 pb-4">
                <div className="text-xs text-theme-muted">
                  {prompt.length > 0 ? `${prompt.length} characters` : 'Press Enter to generate'}
                </div>
                <button
                  onClick={handleCreate}
                  disabled={creating || !prompt.trim()}
                  className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition disabled:opacity-30 disabled:cursor-not-allowed"
                >
                  {creating ? (
                    <>
                      <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
                      Generating...
                    </>
                  ) : (
                    <>
                      Generate
                      <span>→</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {creating && (
              <div className="absolute -bottom-8 left-0 right-0 text-center text-sm text-emerald-600 font-medium">
                <span className="inline-flex items-center gap-2">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                  AI is designing your site...
                </span>
              </div>
            )}
          </div>

          {error && (
            <div className="mt-6 p-4 rounded-2xl bg-red-50 border border-red-100 text-sm text-red-700">
              {error}
            </div>
          )}

          {/* Suggestions */}
          {!creating && (
            <div className="mt-14">
              <p className="text-center text-xs font-semibold text-theme-muted uppercase tracking-widest mb-4">
                Try one of these
              </p>
              <div className="flex flex-wrap gap-2 justify-center">
                {SUGGESTIONS.map((s) => (
                  <button
                    key={s.label}
                    onClick={() => setPrompt(s.prompt)}
                    className="inline-flex items-center gap-2 px-4 py-2.5 bg-background border border-theme-border hover:border-emerald-300 hover:bg-emerald-50/50 rounded-full text-sm font-medium text-theme-text transition"
                  >
                    <span>{s.icon}</span>
                    {s.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

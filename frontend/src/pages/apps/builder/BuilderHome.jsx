import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { builderApi } from '../../../api/apps/builderApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/api$/, '');

export default function BuilderHome() {
  const [sites, setSites] = useState([]);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState({});

  const load = () => {
    setLoading(true);
    builderApi
      .listSites()
      .then((res) => setSites(res?.data?.sites || []))
      .catch(() => setSites([]))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  const onDownload = async (site) => {
    if (!site.currentVersion) {
      alert('No versions yet. Open the site and click Generate first.');
      return;
    }
    setBusy((b) => ({ ...b, [site._id]: true }));
    try {
      const blob = await builderApi.download(site._id, site.currentVersion);
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `${site.slug}-v${site.currentVersion}.zip`;
      a.click();
      window.URL.revokeObjectURL(url);
    } catch {
      alert('Download failed');
    }
    setBusy((b) => ({ ...b, [site._id]: false }));
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-2xl font-bold text-theme-text mb-1">My Sites</h1>
          <p className="text-sm text-theme-muted">
            {sites.length} site{sites.length !== 1 ? 's' : ''} · {sites.filter((s) => s.status === 'generated').length} ready to download
          </p>
        </div>
        <Link
          to="/dashboard/builder/new"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition"
        >
          <span>+</span> New Site
        </Link>
      </div>

      {/* Loading */}
      {loading && (
        <div className="py-20 flex justify-center">
          <Spinner size="lg" />
        </div>
      )}

      {/* Empty state */}
      {!loading && sites.length === 0 && (
        <div className="bg-background rounded-2xl border border-theme-border p-16 text-center">
          <div className="text-5xl mb-4">🌐</div>
          <h2 className="text-lg font-bold text-theme-text mb-2">No sites yet</h2>
          <p className="text-sm text-theme-muted mb-6 max-w-sm mx-auto">
            Describe your idea and let AI build it in seconds.
          </p>
          <Link
            to="/dashboard/builder/new"
            className="inline-flex items-center gap-2 px-6 py-3 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl transition"
          >
            Create your first site →
          </Link>
        </div>
      )}

      {/* Sites grid */}
      {!loading && sites.length > 0 && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {sites.map((site) => {
            const theme = site?.theme || {};
            const primary = theme?.colors?.primary || '#10D9A0';
            const sectionCount = (site?.content?.sections || []).length;
            const isReady = site.status === 'generated' && site.currentVersion > 0;

            return (
              <div
                key={site._id}
                className="group bg-background rounded-2xl border border-theme-border hover:border-emerald-300 hover:shadow-lg transition-all overflow-hidden flex flex-col"
              >
                {/* Preview bar */}
                <div
                  className="h-28 flex items-center justify-center relative"
                  style={{ background: `linear-gradient(135deg, ${primary}25, ${primary}08)` }}
                >
                  <span style={{ color: primary, fontSize: 44 }}>◉</span>
                  {isReady && (
                    <span className="absolute top-3 right-3 text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-emerald-500 text-white">
                      Ready
                    </span>
                  )}
                </div>

                <div className="p-5 flex-1 flex flex-col">
                  <div className="mb-3">
                    <h3 className="text-base font-bold text-theme-text truncate">{site.name}</h3>
                    <p className="text-xs text-theme-muted truncate mt-0.5">/{site.slug}</p>
                  </div>

                  <div className="flex items-center gap-2 text-xs text-theme-muted mb-4 flex-wrap">
                    <span className="flex items-center gap-1">
                      <span className="w-3 h-3 rounded-full border border-theme-border" style={{ background: primary }} />
                      {site.designTemplate}
                    </span>
                    <span>·</span>
                    <span>{sectionCount} sections</span>
                    {site.currentVersion > 0 && (
                      <>
                        <span>·</span>
                        <span>v{site.currentVersion}</span>
                      </>
                    )}
                  </div>

                  {/* Two buttons only */}
                  <div className="mt-auto flex gap-2">
                    <Link
                      to={`/dashboard/builder/${site._id}`}
                      className="flex-1 text-center py-2.5 text-sm font-semibold text-theme-text bg-background-alt hover:bg-gray-200 rounded-xl transition"
                    >
                      ✏️ Edit
                    </Link>
                    <button
                      onClick={() => onDownload(site)}
                      disabled={!isReady || busy[site._id]}
                      className="flex-1 text-center py-2.5 text-sm font-semibold text-white bg-emerald-500 hover:bg-emerald-600 rounded-xl transition disabled:opacity-40 disabled:cursor-not-allowed"
                      title={!isReady ? 'Generate code first' : 'Download ZIP'}
                    >
                      {busy[site._id] ? 'Downloading…' : '⬇ Download'}
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

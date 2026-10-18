import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { builderApi } from '../../../api/apps/builderApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const API_BASE = (import.meta.env.VITE_API_URL || 'http://localhost:8000/api').replace(/\/api$/, '');

export default function BuilderPreview() {
  const { id } = useParams();
  const [site, setSite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [device, setDevice] = useState('desktop'); // desktop | tablet | mobile

  useEffect(() => {
    builderApi
      .getSite(id)
      .then((res) => setSite(res?.data?.site))
      .catch(() => setSite(null))
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) return <div className="h-screen flex items-center justify-center"><Spinner size="lg" /></div>;
  if (!site) return <div className="p-10 text-center text-red-600">Site not found</div>;

  const cacheBuster = Date.now();
  const previewUrl = `${API_BASE}/api/public/preview/${site.slug}?v=${cacheBuster}`;

  const widths = { desktop: '100%', tablet: '768px', mobile: '390px' };

  return (
    <div className="h-screen flex flex-col bg-background-alt">
      {/* Top bar */}
      <div className="h-14 bg-background border-b border-theme-border flex items-center justify-between px-6 flex-shrink-0">
        <div className="flex items-center gap-3">
          <Link
            to={`/dashboard/builder/${id}`}
            className="text-sm font-semibold text-theme-muted hover:text-theme-text"
          >
            ← Back to editor
          </Link>
          <span className="text-theme-muted">|</span>
          <span className="text-sm font-medium text-theme-text">{site.name}</span>
          <span className="text-xs text-theme-muted">/{site.slug}</span>
        </div>

        {/* Device switcher */}
        <div className="flex items-center gap-1 bg-background-alt rounded-lg p-1">
          {[
            { key: 'desktop', icon: '🖥' },
            { key: 'tablet', icon: '��' },
            { key: 'mobile', icon: '📱' },
          ].map((d) => (
            <button
              key={d.key}
              onClick={() => setDevice(d.key)}
              className={`px-3 py-1.5 text-xs font-semibold rounded-md transition ${
                device === d.key ? 'bg-background shadow-sm text-theme-text' : 'text-theme-muted hover:text-theme-text'
              }`}
            >
              {d.icon} {d.key}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <a
            href={previewUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-semibold text-theme-muted hover:text-theme-text"
          >
            ↗ Open in new tab
          </a>
        </div>
      </div>

      {/* Preview iframe */}
      <div className="flex-1 overflow-auto flex justify-center p-4">
        <div
          className="bg-background rounded-lg shadow-lg overflow-hidden transition-all"
          style={{ width: widths[device], maxWidth: '100%', height: '100%' }}
        >
          <iframe
            src={previewUrl}
            title="Site Preview"
            className="w-full h-full border-0"
            sandbox="allow-same-origin allow-scripts allow-forms"
          />
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from 'react';
import { publicApi } from '../api/publicApi.js';

let cache = null;

/**
 * Returns platform branding (name, shortName, logo, logoEmoji, tagline).
 * Sources: CMS brand > env fallback.
 * Cached in module scope for performance.
 */
export function usePlatform() {
  const [platform, setPlatform] = useState(cache || null);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) {
      setPlatform(cache);
      setLoading(false);
      return;
    }

    let cancelled = false;

    publicApi.config()
      .then((res) => {
        if (cancelled) return;
        const payload = res?.data ?? res;
        const p = payload?.platform || {};
        cache = p;
        setPlatform(p);
      })
      .catch(() => {
        if (!cancelled) setPlatform(null);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  // Sensible fallbacks
  const name = platform?.name || platform?.shortName || 'AscentIQ';
  const shortName = platform?.shortName || platform?.name || 'AscentIQ';
  const logo = platform?.logo || '';
  const logoEmoji = platform?.logoEmoji || '';
  const tagline = platform?.tagline || '';

  return { platform, name, shortName, logo, logoEmoji, tagline, loading };
}

export default usePlatform;

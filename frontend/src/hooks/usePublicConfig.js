import { useEffect, useState } from 'react';
import { publicApi } from '../api/publicApi.js';

let cache = null;

export function usePublicConfig() {
  const [config, setConfig] = useState(cache);
  const [loading, setLoading] = useState(!cache);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (cache) return;
    let cancelled = false;

    publicApi
      .config()
      .then((res) => {
        if (cancelled) return;
        // publicApi.config() already unwraps → returns envelope { success, message, data }
        // We want the inner data only.
        const payload = res?.data ?? res;
        cache = payload;
        setConfig(payload);
      })
      .catch((err) => {
        if (cancelled) return;
        setError(err.response?.data?.message || 'Failed to load config');
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return {
    config,
    loading,
    error,
    content: config?.content || {},
    theme: config?.theme || {},
    flags: config?.flags || {},
    announcement: config?.announcement || {},
    products: config?.categories || [],
    featured: config?.featured || [],
    platform: config?.platform || {},
  };
}

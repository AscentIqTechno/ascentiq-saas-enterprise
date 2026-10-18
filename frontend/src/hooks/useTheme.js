import { useEffect, useState } from 'react';
import { publicApi } from '../api/publicApi.js';
import { applyTheme } from '../utils/applyTheme.js';

let cache = null;

/**
 * Fetch theme from CMS and apply it globally.
 * Call this at the top of the app (e.g., in ThemeProvider).
 */
export function useTheme() {
  const [theme, setTheme] = useState(cache || null);
  const [loading, setLoading] = useState(!cache);

  useEffect(() => {
    if (cache) {
      applyTheme(cache);
      return;
    }

    let cancelled = false;

    publicApi.config()
      .then((res) => {
        if (cancelled) return;
        const payload = res?.data ?? res;
        const t = payload?.theme || {};
        cache = t;
        setTheme(t);
        applyTheme(t);
      })
      .catch(() => {
        // On error, keep defaults
        if (!cancelled) setLoading(false);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => { cancelled = true; };
  }, []);

  return { theme, loading };
}

export default useTheme;

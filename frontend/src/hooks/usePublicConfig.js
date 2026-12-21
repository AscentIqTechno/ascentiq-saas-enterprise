import { useEffect, useState } from 'react';
import { publicApi } from '../api/publicApi.js';
import { useLanguage } from '../context/LanguageContext.jsx';

let cache = {};
const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export function usePublicConfig() {
  const { locale } = useLanguage();
  const [config, setConfig] = useState(cache[locale] || null);
  const [loading, setLoading] = useState(!cache[locale]);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (cache[locale]) {
      setConfig(cache[locale]);
      setLoading(false);
      return;
    }
    let cancelled = false;

    const fetchConfig = async (retries = 3) => {
      try {
        const res = await publicApi.config({ locale });
        if (cancelled) return;
        const payload = res?.data ?? res;
        cache[locale] = payload;
        setConfig(payload);
        setError(null);
      } catch (err) {
        if (cancelled) return;
        if (retries > 0) {
          console.warn(`Config fetch failed (${locale}). Retrying... (${retries} left)`);
          await delay(2000);
          return fetchConfig(retries - 1);
        }
        setError(err.response?.data?.message || 'Failed to load config');
      } finally {
        if (!cancelled) setLoading(false);
      }
    };

    fetchConfig();
    return () => { cancelled = true; };
  }, [locale]);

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

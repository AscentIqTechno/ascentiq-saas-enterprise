import { useState, useCallback } from 'react';
import { builderApi } from '../api/apps/builderApi.js';

export function useBuilder() {
  const [sites, setSites] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const loadTemplates = useCallback(async () => {
    try {
      const res = await builderApi.templates();
      setTemplates(res.data.templates);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load templates');
    }
  }, []);

  const loadSites = useCallback(async () => {
    setLoading(true);
    try {
      const res = await builderApi.listSites();
      setSites(res.data.sites);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load sites');
    } finally {
      setLoading(false);
    }
  }, []);

  const createSite = useCallback(async (payload) => {
    const res = await builderApi.createSite(payload);
    setSites((s) => [res.data.site, ...s]);
    return res.data.site;
  }, []);

  const updateSite = useCallback(async (id, payload) => {
    const res = await builderApi.updateSite(id, payload);
    setSites((s) => s.map((x) => (x._id === id ? res.data.site : x)));
    return res.data.site;
  }, []);

  const updateTheme = useCallback(async (id, theme) => {
    const res = await builderApi.updateTheme(id, theme);
    setSites((s) => s.map((x) => (x._id === id ? { ...x, theme: res.data.theme } : x)));
    return res.data.theme;
  }, []);

  const deleteSite = useCallback(async (id) => {
    await builderApi.deleteSite(id);
    setSites((s) => s.filter((x) => x._id !== id));
  }, []);

  const generate = useCallback(async (id, changelog) => {
    const res = await builderApi.generate(id, changelog);
    return res.data;
  }, []);

  return {
    sites, templates, loading, error,
    loadTemplates, loadSites,
    createSite, updateSite, updateTheme, deleteSite, generate,
  };
}

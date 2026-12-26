import { useEffect, useState, useCallback } from "react";
import api from "../../../api/client.js";

export function useTenantIntegrations() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [savedAt, setSavedAt] = useState(null);

  const reload = useCallback(async () => {
    setLoading(true);
    try {
      const r = await api.get("/tenants/current/integrations");
      setData(r.data?.data || null);
    } catch (e) {
      setError(e?.response?.data?.message || e.message);
    } finally { setLoading(false); }
  }, []);

  useEffect(() => { reload(); }, [reload]);

  const save = useCallback(async (patch) => {
    setSaving(true);
    setError(null);
    try {
      const r = await api.patch("/tenants/current/integrations", patch);
      setData(r.data?.data?.integrations || data);
      setSavedAt(Date.now());
      return r.data?.data?.integrations;
    } catch (e) {
      const msg = e?.response?.data?.message || e.message || "Save failed";
      setError(msg);
      throw new Error(msg);
    } finally { setSaving(false); }
  }, [data]);

  return { data, loading, saving, error, savedAt, save, reload };
}

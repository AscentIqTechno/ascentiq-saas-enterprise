import { useEffect, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { Building2, Upload, Loader2 } from "lucide-react";
import api from "../../../api/client.js";

export default function WorkspaceDetailsCard({ compact = false }) {
  const { t } = useTranslation();
  const [name, setName] = useState("");
  const [logoUrl, setLogoUrl] = useState("");
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState(null);
  const fileRef = useRef(null);

  const load = async () => {
    try {
      const r = await api.get("/tenants/current/integrations");
      const d = r.data?.data || {};
      if (d.name) setName(d.name);
      if (d.branding?.logoUrl) setLogoUrl(d.branding.logoUrl);
    } catch (e) {}
  };

  useEffect(() => { load(); }, []);

  const saveName = async () => {
    if (!name.trim() || saving) return;
    setSaving(true); setMsg(null);
    try {
      const r = await api.patch("/tenants/current", { name: name.trim() });
      const updated = r.data?.data?.tenant || r.data?.tenant;
      if (updated) {
        setName(updated.name || name.trim());
        setLogoUrl(updated.branding?.logoUrl || logoUrl);
      }
      setMsg({ ok: true, text: t("integrations.saved") });
      setTimeout(() => setMsg(null), 1800);
    } catch (e) {
      setMsg({ ok: false, text: e?.response?.data?.message || e.message });
      load();
    } finally { setSaving(false); }
  };

  const uploadLogo = async (file) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) return setMsg({ ok: false, text: "Only images allowed" });
    if (file.size > 3 * 1024 * 1024) return setMsg({ ok: false, text: "Max 3 MB" });
    setUploading(true); setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      const r = await api.post("/upload/logo", fd, { timeout: 30000 });
      const url = r.data?.data?.logoUrl || r.data?.logoUrl;
      if (url) { setLogoUrl(url); setMsg({ ok: true, text: t("integrations.saved") }); load(); }
    } catch (e) {
      setMsg({ ok: false, text: e?.response?.data?.message || e.message || "Upload failed" });
    } finally { setUploading(false); }
  };

  return (
    <div className={"border border-gray-200 rounded-xl p-5 bg-white " + (compact ? "" : "")}>
      <div className="flex items-start gap-3 mb-4">
        <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
          <Building2 className="w-5 h-5 text-emerald-600" />
        </div>
        <div>
          <h3 className="text-base font-semibold text-gray-900">{t("integrations.details")}</h3>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.orgName")} *</label>
          <input value={name} onChange={(e) => setName(e.target.value)}
            className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
            placeholder={t("integrations.orgName")} />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.logo")}</label>
          <div className="flex items-center gap-3">
            {logoUrl ? (
              <img src={logoUrl} alt="logo" className="w-10 h-10 rounded-lg object-cover border border-gray-200" />
            ) : (
              <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center text-emerald-700 font-bold">
                {(name || "W").charAt(0).toUpperCase()}
              </div>
            )}
            <input ref={fileRef} type="file" accept="image/*" className="hidden" onChange={(e) => uploadLogo(e.target.files?.[0])} />
            <button type="button" onClick={() => fileRef.current?.click()} disabled={uploading}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-100 hover:bg-gray-200 text-gray-900 text-xs font-medium rounded-lg disabled:opacity-50">
              {uploading ? <Loader2 className="w-3 h-3 animate-spin" /> : <Upload className="w-3 h-3" />}
              {uploading ? t("integrations.uploading") : t("integrations.uploadLogo")}
            </button>
          </div>
        </div>
      </div>

      {msg && <div className={"mt-3 text-xs " + (msg.ok ? "text-emerald-700" : "text-red-700")}>{msg.text}</div>}

      <div className="mt-4 flex justify-end">
        <button onClick={saveName} disabled={saving || !name.trim()}
          className="px-4 py-2 bg-[#22C79A] hover:bg-[#1aab85] text-white text-sm font-semibold rounded-lg disabled:opacity-50">
          {saving ? t("integrations.saving") : t("integrations.save")}
        </button>
      </div>
    </div>
  );
}

import { useState } from "react";
import { X, Copy, CheckCircle2 } from "lucide-react";
import api from "../../api/client.js";
import WorkspaceDetailsCard from "./settings/WorkspaceDetailsCard.jsx";
import StorageCard from "./settings/StorageCard.jsx";
import SmtpCard from "./settings/SmtpCard.jsx";

export default function PublishAppModal({ app, tenantSlug, onClose, onPublished }) {
  const [publishing, setPublishing] = useState(false);
  const [error, setError] = useState(null);
  const [publicUrl, setPublicUrl] = useState(null);

  const submit = async () => {
    setError(null);
    setPublishing(true);
    try {
      const r = await api.post("/tenants/current/apps/" + app.appSlug + "/publish", {});
      const rawUrl = r.data?.data?.publicUrl || ("/apps/" + tenantSlug + "/" + app.appSlug + "/login");
      const url = rawUrl.startsWith("http") ? rawUrl : (window.location.origin + rawUrl);
      setPublicUrl(url);
      if (onPublished) onPublished(r.data?.data);
    } catch (e) {
      setError(e?.response?.data?.message || e.message || "Publish failed");
    } finally { setPublishing(false); }
  };

  const copyUrl = () => navigator.clipboard.writeText(publicUrl || (window.location.origin + "/apps/" + tenantSlug + "/" + app.appSlug + "/login"));

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-3xl bg-white rounded-2xl border border-gray-200 shadow-2xl my-8 flex flex-col max-h-[90vh]">
        <div className="flex items-center justify-between p-6 border-b border-gray-200">
          <div>
            <h2 className="text-xl font-bold text-gray-900">Publish {app.name || app.appSlug}</h2>
            <p className="text-xs text-gray-500 mt-1">Configure these in Settings once — they apply to all published apps.</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>

        <div className="p-6 space-y-5 overflow-y-auto flex-1">
          <WorkspaceDetailsCard />
          <StorageCard />
          <SmtpCard />
        </div>

        {error && <div className="mx-6 mb-4 p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}

        {publicUrl && (
          <div className="mx-6 mb-4 p-3 bg-emerald-50 border border-emerald-200 rounded-lg">
            <div className="text-xs text-emerald-700 mb-1 font-semibold flex items-center gap-1">
              <CheckCircle2 className="w-3 h-3" /> Published!
            </div>
            <div className="flex items-center gap-2">
              <code className="flex-1 text-xs text-gray-900 bg-white border border-gray-200 px-2 py-1 rounded truncate">{publicUrl}</code>
              <button type="button" onClick={copyUrl} className="p-1.5 text-emerald-600 hover:text-emerald-700"><Copy className="w-4 h-4" /></button>
            </div>
          </div>
        )}

        <div className="flex gap-2 justify-end p-6 border-t border-gray-200">
          <button onClick={onClose} className="px-4 py-2 text-gray-500 hover:text-gray-900 text-sm">Cancel</button>
          <button onClick={submit} disabled={publishing}
            className="px-5 py-2 bg-[#22C79A] hover:bg-[#1aab85] text-white font-semibold text-sm rounded-lg disabled:opacity-50">
            {publishing ? "Publishing…" : publicUrl ? "Re-publish" : "Publish"}
          </button>
        </div>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ExternalLink, Loader2, Power, PowerOff, Trash2 } from "lucide-react";
import api from "../../api/client.js";

export default function PublishApps() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(null);
  const [msg, setMsg] = useState(null);

  const load = async () => {
    setLoading(true);
    try {
      const r = await api.get("/tenants/current/apps/published");
      setApps(r.data?.data?.apps || []);
    } catch (e) { setMsg(e?.response?.data?.message || e.message); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, []);

  const toggleActive = async (appSlug) => {
    setToggling(appSlug); setMsg(null);
    try {
      await api.post("/tenants/current/apps/" + appSlug + "/toggle-active");
      await load();
      setMsg({ ok: true, text: "Toggled " + appSlug });
    } catch (e) { setMsg({ ok: false, text: e?.response?.data?.message || e.message }); }
    finally { setToggling(null); }
  };

  const unpublish = async (appSlug) => {
    if (!window.confirm("Delete this published app? Its public URL will stop working.")) return;
    setToggling(appSlug); setMsg(null);
    try {
      await api.delete("/tenants/current/apps/" + appSlug + "/publish");
      await load();
      setMsg({ ok: true, text: "Deleted " + appSlug });
    } catch (e) { setMsg({ ok: false, text: e?.response?.data?.message || e.message }); }
    finally { setToggling(null); }
  };

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-theme-text mb-1">Published Apps</h1>
          <p className="text-sm text-theme-muted">Apps published for end-users across your workspace</p>
        </div>
        <Link to="/dashboard/apps" className="inline-flex items-center gap-2 px-4 py-2 bg-[#22C79A] hover:bg-[#1aab85] text-white text-sm font-semibold rounded-lg">
          Publish New App
        </Link>
      </div>

      {msg && <div className={"p-3 rounded-lg text-sm " + (msg.ok ? "bg-emerald-50 border border-emerald-200 text-emerald-700" : "bg-red-50 border border-red-200 text-red-700")}>{msg.text}</div>}

      {loading ? (
        <div className="bg-background rounded-2xl border border-theme-border p-12 text-center text-theme-muted">Loading…</div>
      ) : apps.length === 0 ? (
        <div className="bg-background rounded-2xl border border-theme-border p-12 text-center">
          <p className="text-sm text-theme-muted mb-4">No apps published yet. Go to <Link to="/dashboard/apps" className="text-emerald-600 hover:underline">My Apps</Link> and click Publish.</p>
        </div>
      ) : (
        <div className="bg-background rounded-2xl border border-theme-border overflow-hidden">
          <table className="w-full text-sm">
            <thead className="bg-background-alt border-b border-theme-border">
              <tr>
                <th className="text-left px-4 py-3 font-semibold text-theme-text">App</th>
                <th className="text-left px-4 py-3 font-semibold text-theme-text">Status</th>
                <th className="text-left px-4 py-3 font-semibold text-theme-text">Published</th>
                <th className="text-left px-4 py-3 font-semibold text-theme-text">Public URL</th>
                <th className="text-right px-4 py-3 font-semibold text-theme-text">Actions</th>
              </tr>
            </thead>
            <tbody>
              {apps.map(a => (
                <tr key={a.appSlug} className="border-b border-theme-border last:border-0">
                  <td className="px-4 py-3">
                    <div className="font-semibold text-theme-text">{a.appName}</div>
                    <div className="text-xs text-theme-muted">{a.appSlug}</div>
                  </td>
                  <td className="px-4 py-3">
                    {a.isActive ? (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                        <Power className="w-3 h-3" /> Active
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-gray-100 text-gray-600 border border-gray-200">
                        <PowerOff className="w-3 h-3" /> Deactivated
                      </span>
                    )}
                  </td>
                  <td className="px-4 py-3 text-xs text-theme-muted">
                    {a.publishedAt ? new Date(a.publishedAt).toLocaleString() : "—"}
                  </td>
                  <td className="px-4 py-3">
                    <a href={a.publicUrl} target="_blank" rel="noreferrer" className="text-xs text-emerald-600 hover:underline inline-flex items-center gap-1">
                      {a.publicUrl} <ExternalLink className="w-3 h-3" />
                    </a>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-2">
                      <button onClick={() => toggleActive(a.appSlug)} disabled={toggling === a.appSlug}
                        className={"text-xs font-semibold inline-flex items-center gap-1 px-3 py-1.5 rounded-lg transition " + (a.isActive ? "text-red-600 hover:bg-red-50 border border-red-200" : "text-emerald-600 hover:bg-emerald-50 border border-emerald-200")}>
                        {toggling === a.appSlug ? <Loader2 className="w-3 h-3 animate-spin" /> : (a.isActive ? <PowerOff className="w-3 h-3" /> : <Power className="w-3 h-3" />)}
                        {a.isActive ? "Deactivate" : "Activate"}
                      </button>
                      <button onClick={() => unpublish(a.appSlug)} disabled={toggling === a.appSlug}
                        className="text-xs font-semibold inline-flex items-center gap-1 px-3 py-1.5 rounded-lg text-red-700 hover:bg-red-50 border border-red-200">
                        <Trash2 className="w-3 h-3" /> Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

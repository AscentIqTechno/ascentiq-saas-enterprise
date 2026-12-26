import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/client.js";

export default function PublicMarketplace() {
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get("/public/published")
      .then(r => setApps(r.data?.data?.apps || []))
      .catch(() => setApps([]))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div className="min-h-screen text-white"
         style={{ backgroundImage: "radial-gradient(circle at top, #0f241c 0%, #090d0b 55%, #060806 100%)" }}>
      <div className="max-w-6xl mx-auto px-6 py-16">
        <h1 className="text-4xl font-bold mb-2">Published Apps</h1>
        <p className="text-zinc-400 mb-10">Explore workspaces using AscentIQ apps.</p>

        {loading ? (
          <div className="text-zinc-500">Loading…</div>
        ) : apps.length === 0 ? (
          <div className="text-zinc-500">No published apps yet.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {apps.map(a => (
              <Link key={a.workspaceSlug + "-" + a.appSlug}
                    to={"/apps/" + a.workspaceSlug + "/" + a.appSlug + "/login"}
                    className="block bg-[#111513] border border-white/10 rounded-2xl p-5 hover:border-white/30 transition">
                <div className="flex items-center gap-3 mb-3">
                  {a.logoUrl ? (
                    <img src={a.logoUrl} alt={a.workspaceName} className="w-10 h-10 rounded-lg object-cover" />
                  ) : (
                    <div className="w-10 h-10 rounded-lg flex items-center justify-center text-white font-bold"
                         style={{ backgroundColor: a.primaryColor || "#22C79A" }}>
                      {(a.workspaceName || "?").charAt(0)}
                    </div>
                  )}
                  <div>
                    <div className="text-sm font-semibold">{a.workspaceName}</div>
                    <div className="text-xs text-zinc-400">{a.appName}</div>
                  </div>
                </div>
                <div className="text-xs text-zinc-500">
                  Published {new Date(a.publishedAt).toLocaleDateString()}
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

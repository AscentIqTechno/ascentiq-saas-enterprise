import { useState } from "react";
import { useTranslation } from "react-i18next";
import { X, AlertTriangle, CheckCircle2, Lock, Loader2 } from "lucide-react";
import api from "../../api/client.js";

export default function TenantDatabaseModal({ onClose, onDone }) {
  const { t } = useTranslation();
  const [mongoUrl, setMongoUrl] = useState("");
  const [testState, setTestState] = useState({ ok: null, dbName: null, existing: [], error: null, testing: false });
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [confirmed, setConfirmed] = useState(false);
  const [starting, setStarting] = useState(false);
  const [jobId, setJobId] = useState(null);
  const [progress, setProgress] = useState(null);
  const [error, setError] = useState(null);
  const [done, setDone] = useState(false);

  const test = async () => {
    setError(null);
    setTestState(s => ({ ...s, testing: true, error: null }));
    try {
      const r = await api.post("/tenants/current/db-mode/test", { mongoUrl });
      const d = r.data?.data;
      setTestState({ ok: true, dbName: d.dbName, existing: d.existingCollections || [], error: null, testing: false });
    } catch (e) {
      setTestState({ ok: false, dbName: null, existing: [], error: e?.response?.data?.message || e.message, testing: false });
    }
  };

  const loadPreview = async () => {
    setError(null);
    setPreviewing(true);
    try {
      const r = await api.post("/tenants/current/db-mode/preview", {});
      setPreview(r.data?.data || null);
    } catch (e) {
      setError(e?.response?.data?.message || e.message);
    } finally { setPreviewing(false); }
  };

  const startMigration = async () => {
    if (!confirmed) return;
    setError(null);
    setStarting(true);
    try {
      const r = await api.post("/tenants/current/db-mode/migrate", { mongoUrl });
      setJobId(r.data?.data?.jobId);
      pollJob(r.data?.data?.jobId);
    } catch (e) {
      setError(e?.response?.data?.message || e.message);
      setStarting(false);
    }
  };

  const pollJob = (id) => {
    const iv = setInterval(async () => {
      try {
        const r = await api.get("/tenants/current/db-mode/migrate/" + id);
        const p = r.data?.data;
        setProgress(p);
        if (p?.status === "done") {
          clearInterval(iv);
          setDone(true);
          setTimeout(() => { onDone && onDone(); }, 1200);
        } else if (p?.status === "failed") {
          clearInterval(iv);
          setStarting(false);
          setError("Migration failed: " + (p.errors?.[0]?.error || "unknown error"));
        }
      } catch { /* keep polling */ }
    }, 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/50 flex items-center justify-center p-4 overflow-y-auto">
      <div className="w-full max-w-2xl bg-white rounded-2xl border border-gray-200 shadow-2xl p-6 my-8">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="text-xl font-bold text-gray-900">{t("dbMigration.st")}</h2>
            <p className="text-xs text-gray-500 mt-1">{t("dbMigration.sub")}</p>
          </div>
          <button onClick={onClose} className="text-gray-400 hover:text-gray-700"><X className="w-5 h-5" /></button>
        </div>

        {done ? (
          <div className="text-center py-8">
            <CheckCircle2 className="w-14 h-14 text-emerald-500 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 mb-1">{t("dbMigration.dt")}</h3>
            <p className="text-sm text-gray-600">{progress?.totalDocs || 0} documents copied to your MongoDB.</p>
          </div>
        ) : progress && progress.status === "running" ? (
          <div className="space-y-4">
            <div className="flex items-center gap-2 text-sm text-emerald-700">
              <Loader2 className="w-4 h-4 animate-spin" /> Migration in progress…
            </div>
            <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-xs font-semibold text-gray-600">{t("dbMigration.csf")}</span>
                <span className="text-sm font-bold text-gray-900">{progress.totalDocs} docs</span>
              </div>
              <div className="max-h-48 overflow-y-auto space-y-1">
                {(progress.copied || []).map((c, i) => (
                  <div key={i} className="flex items-center justify-between text-xs text-gray-600 font-mono">
                    <span>{c.collection}</span><span>{c.count}</span>
                  </div>
                ))}
              </div>
            </div>
            <p className="text-xs text-gray-500">{t("dbMigration.dnc")}</p>
          </div>
        ) : (
          <>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-medium text-gray-700 mb-1">{t("dbMigration.u")}</label>
                <input type="password" value={mongoUrl} onChange={e => { setMongoUrl(e.target.value); setTestState({ ok: null, dbName: null, existing: [], error: null, testing: false }); setPreview(null); setConfirmed(false); }}
                  className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-gray-900 text-sm font-mono focus:border-emerald-500 focus:ring-1 focus:ring-emerald-500 outline-none"
                  placeholder="mongodb+srv://user:pass@cluster.mongodb.net/dbname" />
              </div>

              <button type="button" onClick={test} disabled={!mongoUrl || testState.testing}
                className="px-4 py-2 bg-gray-900 hover:bg-gray-800 text-white text-sm font-semibold rounded-lg disabled:opacity-50">
                {testState.testing ? t("dbMigration.tt") : t("dbMigration.ut")}
              </button>

              {testState.ok === true && (
                <div className="p-3 bg-emerald-50 border border-emerald-200 rounded-lg text-sm">
                  <div className="flex items-center gap-2 text-emerald-700 font-semibold mb-1"><CheckCircle2 className="w-4 h-4" /> {t("dbMigration.c")}</div>
                  <div className="text-xs text-gray-700">{t("dbMigration.d")}: <span className="font-mono">{testState.dbName}</span></div>
                  <div className="text-xs text-gray-700 mt-1">
                    Destination collections: {testState.existing.length === 0 ? t("dbMigration.pe") : testState.existing.join(", ")}
                  </div>
                </div>
              )}

              {testState.ok === false && (
                <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-sm text-red-700">{testState.error}</div>
              )}

              {testState.ok === true && !preview && (
                <button type="button" onClick={loadPreview} disabled={previewing}
                  className="px-4 py-2 bg-gray-100 hover:bg-gray-200 text-gray-900 text-sm font-semibold rounded-lg">
                  {previewing ? t("dbMigration.pl") : t("dbMigration.pe")}
                </button>
              )}

              {preview && (
                <div className="border border-gray-200 rounded-xl p-4">
                  <div className="text-xs font-bold uppercase tracking-wider text-gray-500 mb-2">{t("dbMigration.wm")}</div>
                  <div className="max-h-40 overflow-y-auto space-y-1 mb-2">
                    {Object.entries(preview.counts || {}).filter(([,n]) => n > 0).map(([col, n]) => (
                      <div key={col} className="flex justify-between text-xs font-mono text-gray-700">
                        <span>{col}</span><span>{n}</span>
                      </div>
                    ))}
                  </div>
                  <div className="border-t border-gray-200 pt-2 flex justify-between text-sm font-bold text-gray-900">
                    <span>{t("dbMigration.tot")}</span><span>{preview.total} {t("dbMigration.docs")}</span>
                  </div>
                </div>
              )}

              {preview && (
                <div className="p-3 bg-amber-50 border border-amber-200 rounded-lg">
                  <div className="flex gap-2">
                    <AlertTriangle className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
                    <div className="text-xs text-amber-800 space-y-1">
                      <div className="font-semibold">{t("dbMigration.wt")}</div>
                      <ul className="list-disc list-inside space-y-0.5">
                        <li>{t("dbMigration.w1")}</li>
                        <li><strong>{t("dbMigration.w2")}</strong></li>
                        <li>{t("dbMigration.w3")}</li>
                        <li>{t("dbMigration.w4")}</li>
                      </ul>
                    </div>
                  </div>
                </div>
              )}

              {preview && (
                <label className="flex items-start gap-2 text-sm text-gray-700 cursor-pointer">
                  <input type="checkbox" checked={confirmed} onChange={e => setConfirmed(e.target.checked)} className="mt-1" />
                  <span>{t("dbMigration.ct")}</span>
                </label>
              )}

              {error && <div className="p-3 bg-red-50 border border-red-200 rounded-lg text-red-700 text-sm">{error}</div>}
            </div>

            <div className="flex justify-end gap-2 pt-4">
              <button type="button" onClick={onClose} className="px-4 py-2 text-gray-500 hover:text-gray-900 text-sm">{t("dbMigration.ca")}</button>
              <button type="button" onClick={startMigration} disabled={!confirmed || starting}
                className="px-5 py-2 bg-[#22C79A] hover:bg-[#1aab85] text-white font-semibold text-sm rounded-lg disabled:opacity-50">
                {starting ? t("dbMigration.sr") : t("dbMigration.sb")}
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

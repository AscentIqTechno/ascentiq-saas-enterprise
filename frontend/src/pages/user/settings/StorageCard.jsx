import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { HardDrive, Check, Lock, Loader2, CheckCircle2, XCircle } from "lucide-react";
import api from "../../../api/client.js";
import { useTenantIntegrations } from "./useTenantIntegrations.js";

export default function StorageCard() {
  const { t } = useTranslation();
  const { data, loading, saving, save, reload } = useTenantIntegrations();
  const [mode, setMode] = useState("platform");
  const [provider, setProvider] = useState("cloudinary");
  const [cloudName, setCloudName] = useState("");
  const [apiKey, setApiKey] = useState("");
  const [apiSecret, setApiSecret] = useState("");
  const [folder, setFolder] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    if (data?.storage) {
      const s = data.storage;
      setMode(s.mode || "platform");
      setProvider(s.provider || "cloudinary");
      setCloudName(s.cloudName || "");
      setApiKey(s.apiKey || "");
      setApiSecret(s.apiSecret === "***SAVED***" ? "" : (s.apiSecret || ""));
      setFolder(s.folder || "");
    }
  }, [data?.storage]);

  const locked = data?.storage?.mode === "own";

  const runTest = async () => {
    setTestResult(null); setTesting(true);
    try {
      await api.post("/tenants/current/integrations/storage/test", { provider, cloudName, apiKey, apiSecret });
      setTestResult({ ok: true });
    } catch (e) {
      setTestResult({ ok: false, message: e?.response?.data?.message || e.message });
    } finally { setTesting(false); }
  };

  const submit = async () => {
    setMsg(null);
    try {
      await save({ storage: { mode, provider, cloudName, apiKey, apiSecret, folder } });
      setMsg({ ok: true, text: t("integrations.saved") });
      setTestResult(null);
      reload();
      setTimeout(() => setMsg(null), 1800);
    } catch (e) { setMsg({ ok: false, text: e.message }); }
  };

  if (loading) return <div className="border border-gray-200 rounded-xl p-5 bg-white text-sm text-gray-500">…</div>;

  const canSave = mode === "platform" ? !locked : (testResult?.ok === true || locked);

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-white">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <HardDrive className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-base font-semibold text-gray-900">{t("integrations.storage")}</h3>
              {locked && <span className="inline-flex items-center gap-1 text-xs text-amber-700 bg-amber-50 border border-amber-200 rounded-full px-2 py-0.5"><Lock className="w-3 h-3" /> {t("integrations.locked")}</span>}
            </div>
            <p className="text-xs text-gray-500 mt-0.5">Store uploaded files in your own bucket</p>
          </div>
        </div>
      </div>

      <div className="flex items-center gap-6 mb-4">
        <label className={"flex items-center gap-2 " + (locked ? "cursor-not-allowed opacity-60" : "cursor-pointer")}>
          <input type="radio" checked={mode === "platform"} disabled={locked} onChange={() => setMode("platform")} className="accent-emerald-600" />
          <span className="text-sm text-gray-700">{t("integrations.storagePlatform")}</span>
        </label>
        <label className="flex items-center gap-2 cursor-pointer">
          <input type="radio" checked={mode === "own"} onChange={() => setMode("own")} className="accent-emerald-600" />
          <span className="text-sm text-gray-700">{t("integrations.storageOwn")}</span>
        </label>
      </div>

      {mode === "own" && (
        <>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.provider")}</label>
              <select disabled={locked} value={provider} onChange={(e) => setProvider(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500 disabled:bg-gray-100">
                <option value="cloudinary">Cloudinary</option>
                <option value="s3">AWS S3</option>
                <option value="local">Local</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.cloudName")}</label>
              <input disabled={locked} value={cloudName} onChange={(e) => setCloudName(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500 disabled:bg-gray-100" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.apiKey")}</label>
              <input disabled={locked} value={apiKey} onChange={(e) => setApiKey(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500 disabled:bg-gray-100" />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.apiSecret")}</label>
              <input disabled={locked} type="password" value={apiSecret} onChange={(e) => { setApiSecret(e.target.value); setTestResult(null); }} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500 disabled:bg-gray-100" placeholder="••••••••" />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.folder")}</label>
              <input disabled={locked} value={folder} onChange={(e) => setFolder(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500 disabled:bg-gray-100" placeholder="ascentiq" />
            </div>
          </div>

          {!locked && (
            <div className="flex items-center gap-3 mb-3">
              <button type="button" onClick={runTest} disabled={testing || !provider || (provider !== "local" && (!apiKey || !apiSecret))} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium rounded-lg disabled:opacity-40">
                {testing ? <Loader2 className="w-3 h-3 animate-spin" /> : <Check className="w-3 h-3" />}
                {testing ? t("integrations.testing") : t("integrations.testConnection")}
              </button>
              {testResult?.ok === true && <span className="inline-flex items-center gap-1 text-xs text-emerald-700"><CheckCircle2 className="w-3 h-3" /> {t("integrations.connected")}</span>}
              {testResult?.ok === false && <span className="inline-flex items-center gap-1 text-xs text-red-700"><XCircle className="w-3 h-3" /> {testResult.message}</span>}
            </div>
          )}
        </>
      )}

      {msg && <div className={"text-xs mb-2 " + (msg.ok ? "text-emerald-700" : "text-red-700")}>{msg.text}</div>}

      <div className="flex justify-end">
        <button onClick={submit} disabled={saving || !canSave} className="px-4 py-2 bg-[#22C79A] hover:bg-[#1aab85] text-white text-sm font-semibold rounded-lg disabled:opacity-50">
          {saving ? t("integrations.saving") : t("integrations.save")}
        </button>
      </div>
    </div>
  );
}

import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Mail, Loader2, CheckCircle2, XCircle, Info } from "lucide-react";
import api from "../../../api/client.js";

export default function SmtpCard() {
  const { t } = useTranslation();
  const [host, setHost] = useState("");
  const [port, setPort] = useState(587);
  const [secure, setSecure] = useState(false);
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);
  const [msg, setMsg] = useState(null);

  useEffect(() => {
    api.get("/tenants/current/integrations").then(r => {
      const s = r.data?.data?.smtp || {};
      setHost(s.url || "");
      setPort(Number(s.port) || 587);
      setSecure(Boolean(s.secure));
      setUsername(s.fromEmail || "");
      setPassword(s.password === "***SAVED***" ? "" : (s.password || ""));
    }).catch(() => {});
  }, []);

  const runTest = async () => {
    setTestResult(null); setTesting(true);
    try {
      await api.post("/tenants/current/integrations/smtp/test", { host, port, secure, username, password });
      setTestResult({ ok: true });
    } catch (e) {
      setTestResult({ ok: false, message: e?.response?.data?.message || e.message });
    } finally { setTesting(false); }
  };

  const submit = async () => {
    setMsg(null);
    try {
      if (!host || !username || !password) {
        throw new Error("Host, username and password are required");
      }
      const scheme = secure ? "smtps" : "smtp";
      const smtpUrl = `${scheme}://${encodeURIComponent(username)}:${encodeURIComponent(password)}@${host}:${port}`;
      await api.patch("/tenants/current/integrations", { smtp: { mode: "own", url: smtpUrl, fromEmail: username, fromName: "" } });
      setMsg({ ok: true, text: t("integrations.saved") });
      setTimeout(() => setMsg(null), 1800);
    } catch (e) { setMsg({ ok: false, text: e.message }); }
  };

  return (
    <div className="border border-gray-200 rounded-xl p-5 bg-white">
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
            <Mail className="w-5 h-5 text-emerald-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">{t("integrations.smtpCard.title")}</h3>
            <p className="text-xs text-gray-500 mt-0.5">{t("integrations.smtpCard.subtitle")}</p>
          </div>
        </div>
      </div>

      <div className="p-3 bg-blue-50 border border-blue-200 rounded-lg mb-4 flex gap-2">
        <Info className="w-4 h-4 text-blue-600 flex-shrink-0 mt-0.5" />
        <div className="text-xs text-blue-800">
          {t("integrations.smtpCard.gmailInfo")}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-3 mb-3">
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.smtpCard.host")}</label>
          <input value={host} onChange={(e) => setHost(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500" placeholder="smtp.gmail.com" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.smtpCard.port")}</label>
          <input type="number" value={port} onChange={(e) => setPort(Number(e.target.value))} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.smtpCard.username")}</label>
          <input value={username} onChange={(e) => setUsername(e.target.value)} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500" placeholder="you@gmail.com" />
        </div>
        <div>
          <label className="block text-xs font-medium text-gray-700 mb-1">{t("integrations.smtpCard.password")}</label>
          <input type="password" value={password} onChange={(e) => { setPassword(e.target.value); setTestResult(null); }} className="w-full px-3 py-2 bg-white border border-gray-300 rounded-lg text-sm outline-none focus:border-emerald-500" placeholder="••••••••" />
        </div>
        <div className="col-span-2 flex items-center gap-2">
          <label className="flex items-center gap-2 cursor-pointer text-sm text-gray-700">
            <input type="checkbox" checked={secure} onChange={(e) => setSecure(e.target.checked)} className="accent-emerald-600" />
            {t("integrations.smtpCard.useSSL")}
          </label>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-3">
        <button type="button" onClick={runTest} disabled={testing || !host || !username || !password} className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-gray-900 hover:bg-gray-800 text-white text-xs font-medium rounded-lg disabled:opacity-40">
          {testing ? <Loader2 className="w-3 h-3 animate-spin" /> : <CheckCircle2 className="w-3 h-3" />}
          {testing ? t("integrations.smtpCard.testing") : t("integrations.smtpCard.test")}
        </button>
        {testResult?.ok === true && <span className="inline-flex items-center gap-1 text-xs text-emerald-700"><CheckCircle2 className="w-3 h-3" /> Connected</span>}
        {testResult?.ok === false && <span className="inline-flex items-center gap-1 text-xs text-red-700"><XCircle className="w-3 h-3" /> {testResult.message}</span>}
      </div>

      {msg && <div className={"text-xs mb-2 " + (msg.ok ? "text-emerald-700" : "text-red-700")}>{msg.text}</div>}

      <div className="flex justify-end">
        <button onClick={submit} className="px-4 py-2 bg-[#22C79A] hover:bg-[#1aab85] text-white text-sm font-semibold rounded-lg">{t("integrations.smtpCard.save")}</button>
      </div>
    </div>
  );
}

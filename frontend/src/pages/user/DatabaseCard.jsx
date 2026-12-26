import { useEffect, useState } from "react";
import { useTranslation } from "react-i18next";
import { Database, Lock, CheckCircle2 } from "lucide-react";
import api from "../../api/client.js";
import TenantDatabaseModal from "./TenantDatabaseModal.jsx";

export default function DatabaseCard() {
  const { t } = useTranslation();
  const [info, setInfo] = useState(null);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);

  const load = () => {
    setLoading(true);
    api.get("/tenants/current/db-mode")
      .then(r => setInfo(r.data?.data || null))
      .catch(() => setInfo(null))
      .finally(() => setLoading(false));
  };

  useEffect(() => { load(); }, []);

  if (loading) return <div className="p-6 text-sm text-gray-500">{t("dbMigration.db_card_title", "Loading")}…</div>;
  if (!info) return null;

  const isOwn = info.dbMode === "byodb";

  return (
    <>
      <div className="border border-gray-200 rounded-xl p-5 bg-white">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div className="w-10 h-10 rounded-lg bg-emerald-50 flex items-center justify-center flex-shrink-0">
              <Database className="w-5 h-5 text-emerald-600" />
            </div>
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h3 className="text-base font-semibold text-gray-900">{t("dbMigration.db_card_title", "Database")}</h3>
                {isOwn ? (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-amber-50 text-amber-700 border border-amber-200">
                    <Lock className="w-3 h-3" /> Own MongoDB
                  </span>
                ) : (
                  <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200">
                    <CheckCircle2 className="w-3 h-3" /> Platform DB
                  </span>
                )}
              </div>
              <p className="text-sm text-gray-600">
                {isOwn
                  ? t("dbMigration.db_own_desc", t("dbMigration.od"))
                  : t("dbMigration.db_platform_desc", t("dbMigration.pd"))}
              </p>
              {isOwn && info.dbName && (
                <p className="text-xs text-gray-500 mt-2 font-mono">DB: {info.dbName}</p>
              )}
            </div>
          </div>
          {!isOwn && (
            <button onClick={() => setModalOpen(true)}
              className="px-4 py-2 bg-[#22C79A] hover:bg-[#1aab85] text-white text-sm font-semibold rounded-lg whitespace-nowrap flex-shrink-0">
              Switch to own MongoDB
            </button>
          )}
        </div>
      </div>
      {modalOpen && (
        <TenantDatabaseModal
          onClose={() => setModalOpen(false)}
          onDone={() => { setModalOpen(false); load(); }}
        />
      )}
    </>
  );
}

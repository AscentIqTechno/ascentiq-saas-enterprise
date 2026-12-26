import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { ExternalLink, Lock, Clock } from 'lucide-react';
import { useSubscription } from '../../hooks/useSubscription.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import Spinner from '../../components/shared/Spinner.jsx';
import PublishAppModal from './PublishAppModal.jsx';
import { useState, useEffect } from 'react';
import api from '../../api/client.js';

const toRupees = (paise) => Math.round((paise || 0) / 100);

function localizeProduct(product, locale) {
  if (!product) return product;
  if (locale === 'en' || !product.translations?.[locale]) return product;
  const tr = product.translations[locale];
  return {
    ...product,
    name: tr.name || product.name,
    tagline: tr.tagline || product.tagline,
    description: tr.description || product.description,
  };
}

export default function UserApps() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { apps, subscriptions, loading, error } = useSubscription();
  const [publishApp, setPublishApp] = useState(null);

  const [toggling, setToggling] = useState(null);
  const toggleActive = async (appSlug) => {
    setToggling(appSlug);
    try {
      await api.post("/tenants/current/apps/" + appSlug + "/toggle-active");
      if (typeof reload === "function") reload();
    } catch (e) {
      console.error("toggle failed:", e.message);
    } finally { setToggling(null); }
  };

  const [tenantSlug, setTenantSlug] = useState(null);

  useEffect(() => {
    api.get('/tenants/current')
      .then(r => {
        const t = r.data?.data?.tenant || r.data?.tenant;
        if (t?.slug) setTenantSlug(t.slug);
      })
      .catch(() => {});
  }, []);

  const openAppPath = (appSlug) => {
    if (appSlug === 'ascentiq-hrms' && tenantSlug) return "/apps/" + tenantSlug + "/ascentiq-hrms/dashboard";
    if (appSlug === 'ascentiq-hrms') {
      const slug = (window.location.pathname.match(/^\/apps\/([^/]+)\//) || [])[1];
      return slug ? `/apps/${slug}/ascentiq-hrms/dashboard` : '/apps';
    }
    if (appSlug === 'builder') return '/dashboard/builder';
    return '/dashboard/apps';
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  const enriched = apps.map((a) => {
    const matches = subscriptions.filter((s) => s.productSlug === a.appSlug);
    const sub =
      matches.find((s) => s.status === 'active') ||
      matches.find((s) => s.status === 'trialing') ||
      matches[0] || null;

    const status = sub?.status || 'inactive';
    const trialEnd = sub?.trialEnd ? new Date(sub.trialEnd) : null;
    const daysLeft = trialEnd
      ? Math.max(0, Math.ceil((trialEnd - new Date()) / 86400000))
      : null;

    return {
      ...a,
      subStatus: status,
      isActive: status === 'active',
      isTrialing: status === 'trialing',
      isExpired: status === 'expired',
      daysLeft,
      price: toRupees(sub?.priceSnapshot?.price || 0),
      openPath: openAppPath(a.appSlug),
    };
  });

  const rank = { trialing: 3, active: 2, expired: 1, inactive: 0 };
  enriched.sort((a, b) => (rank[b.subStatus] || 0) - (rank[a.subStatus] || 0));

  const trialingCount = enriched.filter((a) => a.isTrialing).length;
  const activeCount = enriched.filter((a) => a.isActive).length;
  const expiredCount = enriched.filter((a) => a.isExpired).length;

  return (
    <div className="max-w-6xl mx-auto space-y-6">
      <div className="flex items-start justify-between flex-wrap gap-4">
        <div>
          <h1 className="text-3xl font-bold text-theme-text mb-1">{t('apps.title')}</h1>
          <p className="text-sm text-theme-muted">
            {t('apps.activeCount', { count: activeCount })}
            {trialingCount > 0 && ` · ${t('apps.trialCount', { count: trialingCount })}`}
            {expiredCount > 0 && ` · ${t('apps.expiredCount', { count: expiredCount })}`}
          </p>
        </div>
        <Link
          to="/dashboard/billing"
          className="inline-flex items-center gap-2 px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg transition"
        >
          {t('apps.addMore')}
        </Link>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">
          {error}
        </div>
      )}

      {enriched.length === 0 ? (
        <div className="bg-background rounded-2xl border border-theme-border shadow-sm p-12 text-center">
          <h3 className="text-lg font-bold text-theme-text mb-2">{t('apps.noApps')}</h3>
          <p className="text-sm text-theme-muted mb-6 max-w-sm mx-auto">
            {t('apps.noAppsDesc')}
          </p>
          <Link
            to="/dashboard/billing"
            className="inline-block px-5 py-2.5 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-lg transition"
          >
            {t('apps.browseApps')}
          </Link>
        </div>
      ) : (
        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4">
          {enriched.map((a) => {
            const lp = localizeProduct(a.product, locale);
            const name = lp?.name || a.appSlug;
            const tagline = lp?.tagline || lp?.description || '';
            const color = lp?.color || '#22C79A';
            const icon = lp?.icon;

            return (
              <div
                key={a.appSlug}
                className={`group bg-background rounded-2xl border transition-all overflow-hidden ${
                  a.isActive
                    ? 'border-theme-border hover:border-theme-border hover:shadow-lg'
                    : a.isTrialing
                      ? 'border-amber-200 hover:shadow-lg'
                      : 'border-red-200'
                }`}
              >
                <div className="p-6">
                  <div className="flex items-start justify-between mb-4">
                    <div
                      className="w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
                      style={{ backgroundColor: `${color}15` }}
                    >
                      {icon || (
                        <span className="font-bold" style={{ color }}>
                          {name.charAt(0).toUpperCase()}
                        </span>
                      )}
                    </div>
                    {a.isActive && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                        {t('apps.active')}
                      </span>
                    )}
                    {a.isTrialing && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-amber-50 text-amber-700 ring-1 ring-amber-100">
                        {t('apps.trial')}
                      </span>
                    )}
                    {a.isExpired && (
                      <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-red-50 text-red-700 ring-1 ring-red-100">
                        {t('apps.expired')}
                      </span>
                    )}
                  </div>

                  <h3 className="text-base font-bold text-theme-text mb-1">{name}</h3>
                  <p className="text-xs text-theme-muted line-clamp-2 min-h-[2rem] mb-4">
                    {tagline}
                  </p>

                  {a.isTrialing && a.daysLeft !== null && (
                    <div className="flex items-center gap-2 text-xs text-amber-700 bg-amber-50 rounded-lg px-3 py-2 mb-4">
                      <Clock className="w-3.5 h-3.5" />
                      <span className="font-medium">
                        {a.daysLeft > 0
                          ? a.daysLeft === 1
                            ? t('apps.dayLeft')
                            : t('apps.daysLeft', { count: a.daysLeft })
                          : t('apps.trialEndsToday')}
                      </span>
                    </div>
                  )}

                  {a.isExpired && (
                    <div className="flex items-center gap-2 text-xs text-red-700 bg-red-50 rounded-lg px-3 py-2 mb-4">
                      <Lock className="w-3.5 h-3.5" />
                      <span className="font-medium">
                        {t('apps.subscribeToContinue', { price: a.price })}
                      </span>
                    </div>
                  )}
                </div>

                <div className="px-6 py-3 border-t border-theme-border bg-background-alt/50 flex items-center justify-between">
                  {a.isExpired ? (
                    <Link
                      to="/dashboard/billing"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-theme-text hover:text-blue-600 transition"
                    >
                      {t('apps.subscribe')}
                    </Link>
                  ) : (
                    <>
                      <button
                        onClick={() => setPublishApp(a)}
                        className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 transition"
                      >
                        Publish
                      </button>
                    </>
                  )}

                  {a.isTrialing && (
                    <Link
                      to="/dashboard/billing"
                      className="text-xs font-semibold text-amber-700 hover:text-amber-900 transition"
                    >
                      {t('apps.subscribe')}
                    </Link>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
      {publishApp && (
        <PublishAppModal
          app={publishApp}
          tenantSlug={tenantSlug}
          onClose={() => setPublishApp(null)}
          onPublished={() => { setPublishApp(null); if (typeof reload === 'function') reload(); }}
        />
      )}

    </div>

  );
}

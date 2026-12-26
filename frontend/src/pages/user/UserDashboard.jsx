import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Package, CreditCard, Sparkles, ArrowRight, Globe,
  Clock, Lock, ExternalLink, Users,
} from 'lucide-react';
import {
  ResponsiveContainer, PieChart, Pie, Cell, Tooltip,
} from 'recharts';
import { useAuth } from '../../hooks/useAuth.js';
import { useTenant } from '../../hooks/useTenant.js';
import { usePublicConfig } from '../../hooks/usePublicConfig.js';
import { subscriptionApi } from '../../api/subscriptionApi.js';

const COLORS = {
  active: '#10D9A0',
  trialing: '#F59E0B',
  expired: '#EF4444',
};

const toRupees = (paise) => Math.round((paise || 0) / 100);

export default function UserDashboard() {
  const { t } = useTranslation();
  const { user } = useAuth();
  const { tenant: currentTenant } = useTenant();
  const { products: allCategories } = usePublicConfig();
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    subscriptionApi.myApps()
      .then((res) => {
        const list = res?.data?.apps || res?.apps || res?.data || [];
        setApps(Array.isArray(list) ? list : []);
      })
      .catch(() => setApps([]))
      .finally(() => setLoading(false));
  }, []);

  const enrichedApps = apps.map((a) => {
    const sub = a.subscription || a;
    const product = allCategories
      ?.flatMap((c) => c.products || [])
      ?.find((p) => p.slug === a.appSlug || p.appSlug === a.appSlug);

    return {
      ...a,
      product,
      isActive: sub?.status === 'active',
      isTrialing: sub?.status === 'trialing',
      isExpired: sub?.status === 'expired' || sub?.status === 'past_due' || sub?.status === 'cancelled',
      daysLeft: sub?.daysLeft ?? 0,
      price: toRupees(sub?.priceSnapshot?.price || 0),
      openPath: '/dashboard/' + a.appSlug.replace('ascentiq-', ''),
    };
  });

  const activeCount = enrichedApps.filter((a) => a.isActive).length;
  const trialingCount = enrichedApps.filter((a) => a.isTrialing).length;
  const expiredCount = enrichedApps.filter((a) => a.isExpired).length;

  const subsData = [
    { name: t('user.active'), value: activeCount, color: COLORS.active },
    { name: 'Trial', value: trialingCount, color: COLORS.trialing },
    { name: 'Expired', value: expiredCount, color: COLORS.expired },
  ].filter((d) => d.value > 0);

  const monthlyCost = enrichedApps
    .filter((a) => a.isActive || a.isTrialing)
    .reduce((sum, a) => sum + a.price, 0);

  const KPIS = [
    {
      label: t('user.currentPlan'),
      value: user?.plan || 'free',
      sub: t('user.billingTier'),
      icon: Sparkles,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      ring: 'ring-purple-100',
    },
    {
      label: t('user.activeApps'),
      value: activeCount,
      sub: trialingCount > 0 ? `${trialingCount} in trial` : t('user.allSubscribed'),
      icon: Package,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      ring: 'ring-emerald-100',
    },
    {
      label: t('user.monthlyCost'),
      value: '₹' + monthlyCost.toLocaleString('en-IN'),
      sub: t('user.activeSubscriptions'),
      icon: CreditCard,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      ring: 'ring-amber-100',
    },
  ];

  const visibleApps = enrichedApps.slice(0, 3);
  const firstName = (user?.name || '').split(' ')[0] || 'there';

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/10 backdrop-blur text-xs font-medium text-emerald-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            {t('user.goodMorning', { name: firstName })}
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">
            {t('user.heroTitle', { name: firstName })}
          </h1>

          <p className="text-sm text-gray-200 mb-5 max-w-2xl">
            {currentTenant?.name || t('user.myWorkspace')} — {t('user.heroSubtitle')}
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/dashboard/billing"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition"
            >
              {t('user.browseApps')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            {trialingCount > 0 && (
              <Link
                to="/dashboard/billing"
                className="inline-flex items-center gap-2 px-5 py-2.5 bg-background/10 hover:bg-background/20 text-white text-sm font-semibold rounded-lg backdrop-blur transition"
              >
                Subscribe now
              </Link>
            )}
          </div>
        </div>
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {KPIS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-background rounded-2xl border border-theme-border p-5 hover:shadow-md transition">
              <div className={'w-10 h-10 rounded-xl ' + kpi.bg + ' ' + kpi.ring + ' ring-1 flex items-center justify-center mb-3'}>
                <Icon className={'w-5 h-5 ' + kpi.color} />
              </div>
              <div className="text-2xl font-bold text-theme-text mb-0.5">{kpi.value}</div>
              <div className="text-xs font-semibold text-theme-text mb-0.5">{kpi.label}</div>
              <div className="text-[11px] text-theme-muted">{kpi.sub}</div>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <div className="bg-background rounded-2xl border border-theme-border p-6">
          <h2 className="text-base font-semibold text-theme-text mb-1">{t('user.yourApps')}</h2>
          <p className="text-xs text-theme-muted mb-4">{t('user.subscriptionBreakdown')}</p>

          {subsData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-sm text-theme-muted">
              {t('user.noSites')}
            </div>
          ) : (
            <>
              <ResponsiveContainer width="100%" height={180}>
                <PieChart>
                  <Pie
                    data={subsData}
                    cx="50%"
                    cy="50%"
                    innerRadius={50}
                    outerRadius={75}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {subsData.map((entry, idx) => (
                      <Cell key={idx} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-2 mt-3">
                {subsData.map((s) => (
                  <div key={s.name} className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: s.color }} />
                      <span className="text-theme-muted">{s.name}</span>
                    </div>
                    <span className="font-semibold text-theme-text">{s.value}</span>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>

        <div className="lg:col-span-2 bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">{t('user.recentSites')}</h2>
              <p className="text-xs text-theme-muted">{t('user.builderProjects')}</p>
            </div>
            <Link
              to="/dashboard/builder"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              {t('user.viewAll')}
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6">
            <div className="text-center py-8">
              <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-background-alt flex items-center justify-center">
                <Globe className="w-7 h-7 text-theme-muted" />
              </div>
              <p className="text-sm font-semibold text-theme-text mb-1">{t('user.noSites')}</p>
              <p className="text-xs text-theme-muted mb-5">{t('user.buildFirstSite')}</p>
              <Link
                to="/dashboard/builder/new"
                className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-xs font-semibold rounded-lg transition"
              >
                {t('user.createFirstSite')}
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">{t('user.yourApps')}</h2>
              <p className="text-xs text-theme-muted">{activeCount} active · {trialingCount} in trial</p>
            </div>
            <Link
              to="/dashboard/apps"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              Manage
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="divide-y divide-gray-100">
            {loading && <div className="p-6 text-center text-xs text-theme-muted">Loading…</div>}
            {!loading && visibleApps.length === 0 && (
              <div className="p-6 text-center text-xs text-theme-muted">No apps</div>
            )}
            {!loading && visibleApps.map((a) => {
              const name = a.product?.name || a.appSlug;
              const color = a.product?.color || '#22C79A';
              return (
                <Link
                  key={a.appSlug}
                  to={a.openPath}
                  className="flex items-center gap-3 px-6 py-4 hover:bg-background-alt transition"
                >
                  <div
                    className="w-10 h-10 rounded-lg flex items-center justify-center text-lg flex-shrink-0"
                    style={{ backgroundColor: color + '15' }}
                  >
                    {a.product?.icon || (
                      <span className="font-bold text-sm" style={{ color }}>
                        {name.charAt(0)}
                      </span>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-theme-text truncate">{name}</div>
                    <div className="text-xs">
                      {a.isActive && <span className="text-emerald-600 font-medium">{t('user.active')}</span>}
                      {a.isTrialing && <span className="text-amber-600 font-medium">Trial · {a.daysLeft}d left</span>}
                      {a.isExpired && <span className="text-red-600 font-medium">Expired</span>}
                    </div>
                  </div>
                  {a.isExpired ? (
                    <Lock className="w-4 h-4 text-red-500" />
                  ) : a.isTrialing ? (
                    <Clock className="w-4 h-4 text-amber-500" />
                  ) : (
                    <ExternalLink className="w-4 h-4 text-theme-muted" />
                  )}
                </Link>
              );
            })}
          </div>
        </div>

        <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">{t('user.team')}</h2>
              <p className="text-xs text-theme-muted">Workspace members</p>
            </div>
            <Link
              to="/dashboard/team"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              Manage
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6">
            <div className="flex items-center gap-3 p-3 rounded-lg border border-theme-border bg-background-alt/50">
              <div className="w-10 h-10 rounded-full bg-gradient-to-br from-emerald-500 to-emerald-600 flex items-center justify-center overflow-hidden flex-shrink-0">
                {user?.avatar ? (
                  <img src={user.avatar} alt="" className="w-full h-full object-cover" />
                ) : (
                  <span className="text-white text-sm font-bold">
                    {(user?.name || '?').charAt(0).toUpperCase()}
                  </span>
                )}
              </div>
              <div className="flex-1 min-w-0">
                <div className="text-sm font-semibold text-theme-text truncate">{user?.name}</div>
                <div className="text-xs text-theme-muted truncate">{user?.email}</div>
              </div>
              <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100">
                Owner
              </span>
            </div>

            <Link
              to="/dashboard/team"
              className="mt-4 flex items-center justify-center gap-2 w-full py-2.5 border-2 border-dashed border-theme-border hover:border-secondary rounded-lg text-xs font-semibold text-theme-muted hover:text-theme-text transition"
            >
              <Users className="w-4 h-4" />
              Invite team member
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

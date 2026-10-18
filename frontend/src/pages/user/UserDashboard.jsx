import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  PieChart, Pie, Cell, ResponsiveContainer, Tooltip,
} from 'recharts';
import {
  Sparkles, Package, Users, Globe, ArrowRight, ExternalLink,
  Clock, Lock, TrendingUp, CreditCard, Building2,
} from 'lucide-react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTenant } from '../../hooks/useTenant.js';
import { useSubscription } from '../../hooks/useSubscription.js';

const toRupees = (paise) => Math.round((paise || 0) / 100);

const COLORS = {
  active: '#10B981',
  trialing: '#3B82F6',
  expired: '#EF4444',
};

export default function UserDashboard() {
  const { user } = useAuth();
  const { currentTenant } = useTenant();
  const { apps, subscriptions, loading } = useSubscription();

  const firstName = (user?.name || '').split(' ')[0] || 'there';

  // Enrich apps
  const enrichedApps = apps.map((a) => {
    const matches = subscriptions.filter((s) => s.productSlug === a.appSlug);
    const sub =
      matches.find((s) => s.status === 'active') ||
      matches.find((s) => s.status === 'trialing') ||
      matches[0] || null;
    const status = sub?.status || 'inactive';
    const trialEnd = sub?.trialEnd ? new Date(sub.trialEnd) : null;
    const daysLeft = trialEnd ? Math.max(0, Math.ceil((trialEnd - new Date()) / 86400000)) : null;
    return {
      ...a,
      subStatus: status,
      isActive: status === 'active',
      isTrialing: status === 'trialing',
      isExpired: status === 'expired',
      daysLeft,
      price: toRupees(sub?.priceSnapshot?.price || 0),
      openPath: '/dashboard/' + a.appSlug.replace('ascentiq-', ''),
    };
  });

  const activeCount = enrichedApps.filter((a) => a.isActive).length;
  const trialingCount = enrichedApps.filter((a) => a.isTrialing).length;
  const expiredCount = enrichedApps.filter((a) => a.isExpired).length;

  // Subscriptions breakdown
  const subsData = [
    { name: 'Active', value: activeCount, color: COLORS.active },
    { name: 'Trial', value: trialingCount, color: COLORS.trialing },
    { name: 'Expired', value: expiredCount, color: COLORS.expired },
  ].filter((d) => d.value > 0);

  // Monthly cost (from active + trialing apps)
  const monthlyCost = enrichedApps
    .filter((a) => a.isActive || a.isTrialing)
    .reduce((sum, a) => sum + a.price, 0);

  // KPIs
  const KPIS = [
    {
      label: 'Current Plan',
      value: user?.plan || 'free',
      sub: 'Billing tier',
      icon: Sparkles,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      ring: 'ring-purple-100',
    },
    {
      label: 'Active Apps',
      value: activeCount,
      sub: trialingCount > 0 ? trialingCount + ' in trial' : 'All subscribed',
      icon: Package,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      ring: 'ring-emerald-100',
    },
    {
      label: 'Monthly Cost',
      value: '₹' + monthlyCost.toLocaleString('en-IN'),
      sub: 'Active subscriptions',
      icon: CreditCard,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      ring: 'ring-amber-100',
    },
    {
      label: 'Sites Built',
      value: '0',
      sub: 'Build your first',
      icon: Globe,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      ring: 'ring-blue-100',
    },
  ];

  // Show up to 3 apps
  const visibleApps = enrichedApps.slice(0, 3);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Hero */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-background/10 backdrop-blur text-xs font-medium text-emerald-300 mb-3">
            <Sparkles className="w-3.5 h-3.5" />
            Good morning, {firstName}
          </div>

          <h1 className="text-2xl font-bold text-white mb-1">
            Welcome back, {firstName}
          </h1>

          <p className="text-sm text-gray-200 mb-5 max-w-2xl">
            {currentTenant?.name || 'Your workspace'} is all set.
            {trialingCount > 0
              ? ' ' + trialingCount + ' app' + (trialingCount !== 1 ? 's' : '') + ' still in trial.'
              : ' Explore your apps to get started.'}
          </p>

          <div className="flex flex-wrap gap-3">
            <Link
              to="/dashboard/billing"
              className="inline-flex items-center gap-2 px-5 py-2.5 bg-emerald-500 hover:bg-emerald-600 text-white text-sm font-semibold rounded-lg transition"
            >
              Browse apps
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

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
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

      {/* Charts + Recent sites */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Subscriptions donut */}
        <div className="bg-background rounded-2xl border border-theme-border p-6">
          <h2 className="text-base font-semibold text-theme-text mb-1">Your Apps</h2>
          <p className="text-xs text-theme-muted mb-4">Subscription breakdown</p>

          {subsData.length === 0 ? (
            <div className="h-[200px] flex items-center justify-center text-sm text-theme-muted">
              No subscriptions yet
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

        {/* Recent sites */}
        <div className="lg:col-span-2 bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">Recent Sites</h2>
              <p className="text-xs text-theme-muted">Your Builder projects</p>
            </div>
            <Link
              to="/dashboard/builder"
              className="text-xs font-semibold text-emerald-600 hover:text-emerald-700 inline-flex items-center gap-1"
            >
              View all
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="p-6">
            <div className="text-center py-8">
              <div className="w-14 h-14 mx-auto mb-3 rounded-xl bg-background-alt flex items-center justify-center">
                <Globe className="w-7 h-7 text-theme-muted" />
              </div>
              <p className="text-sm font-semibold text-theme-text mb-1">No sites yet</p>
              <p className="text-xs text-theme-muted mb-5">Build your first website with Builder</p>
              <Link
                to="/dashboard/builder/new"
                className="inline-flex items-center gap-2 px-4 py-2 bg-secondary hover:bg-secondary/90 text-white text-xs font-semibold rounded-lg transition"
              >
                Create your first site
                <ArrowRight className="w-3.5 h-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>

      {/* Your Apps + Team */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* Your apps */}
        <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">Your Apps</h2>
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
                      {a.isActive && <span className="text-emerald-600 font-medium">Active</span>}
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

        {/* Team + workspace */}
        <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
          <div className="px-6 py-4 border-b border-theme-border flex items-center justify-between">
            <div>
              <h2 className="text-base font-semibold text-theme-text">Team</h2>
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

import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  LineChart, Line, BarChart, Bar, PieChart, Pie, Cell,
  XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid, Legend,
} from 'recharts';
import {
  Users, Building2, Package, IndianRupee, TrendingUp,
  ArrowRight, Activity, CreditCard, Globe,
} from 'lucide-react';
import { adminApi } from '../../api/adminApi.js';
import { useAuth } from '../../hooks/useAuth.js';

const toRupees = (paise) => Math.round((paise || 0) / 100);

const COLORS = {
  active: '#10B981',
  trialing: '#3B82F6',
  expired: '#EF4444',
  revenue: '#8B5CF6',
  users: '#06B6D4',
};

export default function AdminDashboard() {
  const { user } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const load = async () => {
    try {
      const res = await adminApi.getStats();
      setStats(res?.data || res);
      setError(null);
    } catch (err) {
      setError(err?.response?.data?.message || 'Failed to load stats');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // Auto-refresh every 30s
    const interval = setInterval(load, 30000);
    return () => clearInterval(interval);
  }, []);

  if (loading) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="animate-pulse space-y-6">
          <div className="h-24 bg-gray-200 rounded-2xl" />
          <div className="grid grid-cols-4 gap-4">
            {[1,2,3,4].map(i => <div key={i} className="h-32 bg-gray-200 rounded-2xl" />)}
          </div>
          <div className="grid grid-cols-3 gap-4">
            <div className="col-span-2 h-80 bg-gray-200 rounded-2xl" />
            <div className="h-80 bg-gray-200 rounded-2xl" />
          </div>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="max-w-7xl mx-auto">
        <div className="p-6 rounded-2xl bg-red-50 border border-red-200">
          <div className="text-sm font-semibold text-red-800 mb-1">Failed to load</div>
          <p className="text-sm text-red-600 mb-4">{error}</p>
          <button onClick={load} className="px-4 py-2 bg-red-600 hover:bg-red-700 text-white text-sm font-semibold rounded-lg">
            Retry
          </button>
        </div>
      </div>
    );
  }

  const firstName = (user?.name || '').split(' ')[0] || 'Admin';

  // KPI cards
  const KPIS = [
    {
      label: 'Total Users',
      value: stats?.counts?.users || 0,
      growth: `+${stats?.growth?.usersLast7Days || 0} last 7d`,
      icon: Users,
      color: 'text-blue-600',
      bg: 'bg-blue-50',
      ring: 'ring-blue-100',
    },
    {
      label: 'Tenants',
      value: stats?.counts?.tenants || 0,
      growth: `+${stats?.growth?.tenantsLast7Days || 0} last 7d`,
      icon: Building2,
      color: 'text-emerald-600',
      bg: 'bg-emerald-50',
      ring: 'ring-emerald-100',
    },
    {
      label: 'Products',
      value: stats?.counts?.products || 0,
      growth: `${stats?.counts?.publishedSites || 0} sites built`,
      icon: Package,
      color: 'text-purple-600',
      bg: 'bg-purple-50',
      ring: 'ring-purple-100',
    },
    {
      label: 'Revenue (30d)',
      value: '₹' + toRupees(stats?.revenue?.totalLast30Days).toLocaleString('en-IN'),
      growth: `${stats?.revenue?.paymentCount || 0} payments`,
      icon: IndianRupee,
      color: 'text-amber-600',
      bg: 'bg-amber-50',
      ring: 'ring-amber-100',
    },
  ];

  // Prepare chart data
  const revChartData = (stats?.charts?.dailyRevenue || []).map(d => ({
    date: d._id?.slice(5) || '',
    amount: toRupees(d.amount),
    count: d.count,
  }));

  const userChartData = (stats?.charts?.dailyUsers || []).map(d => ({
    date: d._id?.slice(5) || '',
    users: d.count,
  }));

  const subsData = [
    { name: 'Active', value: stats?.subscriptions?.active || 0, color: COLORS.active },
    { name: 'Trial', value: stats?.subscriptions?.trialing || 0, color: COLORS.trialing },
    { name: 'Expired', value: stats?.subscriptions?.expired || 0, color: COLORS.expired },
  ].filter(d => d.value > 0);

  return (
    <div className="max-w-7xl mx-auto space-y-6">
      {/* Welcome */}
      <div className="bg-gradient-to-br from-gray-900 via-gray-900 to-gray-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="text-xs font-semibold text-emerald-400 mb-2 uppercase tracking-wider">Admin Console</div>
          <h1 className="text-2xl font-bold mb-1 text-white">Welcome back, {firstName}</h1>
          <p className="text-sm text-gray-200">
            {stats?.subscriptions?.active || 0} active subscriptions · {stats?.subscriptions?.trialing || 0} in trial · ₹{toRupees(stats?.revenue?.totalLast30Days || 0).toLocaleString('en-IN')} revenue (30d)
          </p>
        </div>
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-emerald-500/10 blur-3xl pointer-events-none" />
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {KPIS.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <div key={kpi.label} className="bg-background rounded-2xl border border-theme-border p-5 hover:shadow-md transition">
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl ${kpi.bg} ${kpi.ring} ring-1 flex items-center justify-center`}>
                  <Icon className={`w-5 h-5 ${kpi.color}`} />
                </div>
              </div>
              <div className="text-2xl font-bold text-theme-text mb-0.5">{kpi.value}</div>
              <div className="text-xs font-semibold text-theme-text mb-0.5">{kpi.label}</div>
              <div className="text-[11px] text-theme-muted">{kpi.growth}</div>
            </div>
          );
        })}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Revenue chart */}
        <div className="lg:col-span-2 bg-background rounded-2xl border border-theme-border p-6">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-semibold text-theme-text">Revenue</h2>
              <p className="text-xs text-theme-muted">Last 30 days</p>
            </div>
            <div className="text-right">
              <div className="text-lg font-bold text-theme-text">₹{toRupees(stats?.revenue?.totalLast30Days || 0).toLocaleString('en-IN')}</div>
              <div className="text-xs text-emerald-600 font-medium">{stats?.revenue?.paymentCount || 0} payments</div>
            </div>
          </div>
          <ResponsiveContainer width="100%" height={220}>
            <LineChart data={revChartData}>
              <defs>
                <linearGradient id="revenueGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={COLORS.revenue} stopOpacity={0.3}/>
                  <stop offset="100%" stopColor={COLORS.revenue} stopOpacity={0}/>
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip
                contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.1)', fontSize: 12 }}
                formatter={(value) => ['₹' + value.toLocaleString('en-IN'), 'Revenue']}
              />
              <Line
                type="monotone"
                dataKey="amount"
                stroke={COLORS.revenue}
                strokeWidth={2.5}
                dot={{ fill: COLORS.revenue, r: 4 }}
                activeDot={{ r: 6 }}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Subscriptions donut */}
        <div className="bg-background rounded-2xl border border-theme-border p-6">
          <h2 className="text-base font-semibold text-theme-text mb-1">Subscriptions</h2>
          <p className="text-xs text-theme-muted mb-4">Status breakdown</p>

          {subsData.length === 0 ? (
            <div className="h-[220px] flex items-center justify-center text-sm text-theme-muted">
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
                  <Tooltip
                    contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }}
                  />
                </PieChart>
              </ResponsiveContainer>

              <div className="space-y-2 mt-3">
                {subsData.map(s => (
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
      </div>

      {/* Second row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* User signups */}
        <div className="bg-background rounded-2xl border border-theme-border p-6">
          <h2 className="text-base font-semibold text-theme-text mb-1">Signups</h2>
          <p className="text-xs text-theme-muted mb-4">Last 30 days</p>
          <ResponsiveContainer width="100%" height={180}>
            <BarChart data={userChartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f3f4f6" vertical={false} />
              <XAxis dataKey="date" tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <YAxis tick={{ fontSize: 11, fill: '#9CA3AF' }} axisLine={false} tickLine={false} />
              <Tooltip contentStyle={{ borderRadius: 12, border: '1px solid #E5E7EB', fontSize: 12 }} />
              <Bar dataKey="users" fill={COLORS.users} radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>

        {/* Top products */}
        <div className="bg-background rounded-2xl border border-theme-border p-6">
          <h2 className="text-base font-semibold text-theme-text mb-4">Top Products</h2>
          <div className="space-y-3">
            {(stats?.topProducts || []).slice(0, 5).map((p, idx) => (
              <div key={p._id} className="flex items-center gap-3">
                <div className="w-6 h-6 rounded-md bg-background-alt flex items-center justify-center text-xs font-bold text-theme-muted flex-shrink-0">
                  {idx + 1}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-theme-text truncate">{p._id}</div>
                </div>
                <div className="text-xs font-semibold text-theme-muted">{p.count}</div>
              </div>
            ))}
            {(!stats?.topProducts || stats.topProducts.length === 0) && (
              <div className="text-sm text-theme-muted text-center py-8">No products yet</div>
            )}
          </div>
        </div>

        {/* Recent activity */}
        <div className="bg-background rounded-2xl border border-theme-border p-6">
          <h2 className="text-base font-semibold text-theme-text mb-4">Recent Users</h2>
          <div className="space-y-3">
            {(stats?.recentUsers || []).map((u) => (
              <div key={u._id} className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gradient-to-br from-gray-700 to-gray-900 flex items-center justify-center overflow-hidden flex-shrink-0">
                  {u.avatar ? (
                    <img src={u.avatar} alt="" className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-white text-[10px] font-bold">
                      {(u.name || '?').charAt(0).toUpperCase()}
                    </span>
                  )}
                </div>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-medium text-theme-text truncate">{u.name}</div>
                  <div className="text-xs text-theme-muted truncate">{u.email}</div>
                </div>
              </div>
            ))}
            {(!stats?.recentUsers || stats.recentUsers.length === 0) && (
              <div className="text-sm text-theme-muted text-center py-8">No users yet</div>
            )}
          </div>
        </div>
      </div>

      {/* Quick actions */}
      <div className="bg-background rounded-2xl border border-theme-border p-6">
        <h2 className="text-base font-semibold text-theme-text mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
          <Link to="/admin/products" className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-secondary hover:shadow-md transition group">
            <Package className="w-5 h-5 text-theme-muted group-hover:text-theme-text" />
            <span className="text-sm font-medium text-theme-text group-hover:text-theme-text">Manage Products</span>
          </Link>
          <Link to="/admin/tenants" className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-secondary hover:shadow-md transition group">
            <Building2 className="w-5 h-5 text-theme-muted group-hover:text-theme-text" />
            <span className="text-sm font-medium text-theme-text group-hover:text-theme-text">View Tenants</span>
          </Link>
          <Link to="/admin/users" className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-secondary hover:shadow-md transition group">
            <Users className="w-5 h-5 text-theme-muted group-hover:text-theme-text" />
            <span className="text-sm font-medium text-theme-text group-hover:text-theme-text">All Users</span>
          </Link>
          <Link to="/admin/settings" className="flex items-center gap-3 p-4 rounded-xl border border-theme-border hover:border-secondary hover:shadow-md transition group">
            <Activity className="w-5 h-5 text-theme-muted group-hover:text-theme-text" />
            <span className="text-sm font-medium text-theme-text group-hover:text-theme-text">Platform Flags</span>
          </Link>
        </div>
      </div>
    </div>
  );
}

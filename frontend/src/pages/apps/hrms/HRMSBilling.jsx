import { useEffect, useState } from 'react';
import {
  CreditCard, AlertCircle, CheckCircle2, Clock, Loader2,
  Building2, Sparkles, ChevronRight, Calendar,
} from 'lucide-react';
import { useHrmsAuth } from '../../../context/HrmsAuthContext.jsx';
import { hrmsApi } from '../../../api/apps/hrmsApi.js';
import Spinner from '../../../components/shared/Spinner.jsx';

const HRMS_APP_SLUG = 'ascentiq-hrms';

const fmtDate = (d) => {
  if (!d) return '—';
  try { return new Date(d).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' }); }
  catch { return '—'; }
};

const daysBetween = (a, b) => {
  const ms = new Date(b) - new Date(a);
  return Math.max(0, Math.ceil(ms / (1000 * 60 * 60 * 24)));
};

export default function HRMSBilling() {
  const { tenant } = useHrmsAuth();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [info, setInfo] = useState(null);

  useEffect(() => {
    // Try backend billing endpoint first; fall back to /auth/me tenant payload
    Promise.all([
      hrmsApi.getMe?.().catch(() => null),
    ])
      .then(() => {
        // Derive from context tenant (already loaded)
        const t = tenant || {};
        const hrmsApp = (t.activeApps || []).find((a) => a.appSlug === HRMS_APP_SLUG);
        setInfo({
          tenantName: t.name,
          tenantSlug: t.slug,
          hrmsApp: hrmsApp || null,
        });
      })
      .catch((err) => setError(err?.response?.data?.message || 'Failed to load billing'))
      .finally(() => setLoading(false));
  }, [tenant]);

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  if (!info) {
    return (
      <div className="max-w-3xl mx-auto bg-background rounded-2xl border border-theme-border p-8 text-center">
        <AlertCircle className="w-12 h-12 text-red-500 mx-auto mb-3" />
        <p className="text-sm text-theme-muted">{error || 'No billing information available'}</p>
      </div>
    );
  }

  const app = info.hrmsApp;
  const now = new Date();
  const isActive = app?.status === 'active';
  const expiresAt = app?.expiresAt ? new Date(app.expiresAt) : null;
  const expired = expiresAt && expiresAt < now;
  const daysLeft = expiresAt ? daysBetween(now, expiresAt) : null;
  const planSlug = app?.planSlug || 'trial';

  // ── Determine state ─────────────────────────────────
  let stateLabel = 'No active plan';
  let stateCls = 'bg-gray-100 text-gray-700 border-gray-200';
  let StateIcon = AlertCircle;

  if (isActive && !expired && daysLeft !== null) {
    stateLabel = daysLeft <= 5 ? `Trial expiring — ${daysLeft}d left` : `Active — ${daysLeft}d remaining`;
    stateCls = daysLeft <= 5
      ? 'bg-amber-50 text-amber-700 border-amber-200'
      : 'bg-emerald-50 text-emerald-700 border-emerald-200';
    StateIcon = daysLeft <= 5 ? Clock : CheckCircle2;
  } else if (isActive && !expiresAt) {
    stateLabel = 'Active — no expiry';
    stateCls = 'bg-emerald-50 text-emerald-700 border-emerald-200';
    StateIcon = CheckCircle2;
  } else if (expired) {
    stateLabel = 'Expired';
    stateCls = 'bg-red-50 text-red-700 border-red-200';
    StateIcon = AlertCircle;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-5">
      <div>
        <h1 className="text-xl font-bold text-theme-text">Billing</h1>
        <p className="text-xs text-theme-muted mt-0.5">Your HRMS subscription and plan</p>
      </div>

      {/* Current plan card */}
      <div className="bg-gradient-to-br from-blue-600 via-blue-600 to-blue-800 rounded-2xl p-6 text-white relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-start justify-between gap-4 flex-wrap">
            <div>
              <div className="text-xs font-medium text-blue-200 uppercase tracking-wider mb-1">
                Current plan
              </div>
              <h2 className="text-2xl font-bold mb-1 capitalize">
                {planSlug.replace('hrms-', '').replace('-', ' ')}
              </h2>
              <div className="text-sm text-blue-100">
                {info.tenantName || 'Your organization'}
              </div>
            </div>
            <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-white/15 backdrop-blur border border-white/20">
              <StateIcon className="w-4 h-4" />
              <span className="text-xs font-semibold">{stateLabel}</span>
            </div>
          </div>

          {expiresAt && (
            <div className="mt-6 grid grid-cols-2 gap-4">
              <div>
                <div className="text-[11px] uppercase tracking-wider text-blue-200 mb-1">Activated</div>
                <div className="text-sm font-semibold">{fmtDate(app.activatedAt)}</div>
              </div>
              <div>
                <div className="text-[11px] uppercase tracking-wider text-blue-200 mb-1">
                  {expired ? 'Expired on' : 'Renews / expires on'}
                </div>
                <div className="text-sm font-semibold">{fmtDate(expiresAt)}</div>
              </div>
            </div>
          )}

          {daysLeft !== null && !expired && (
            <div className="mt-6">
              <div className="flex items-center justify-between text-xs text-blue-100 mb-2">
                <span>Days remaining</span>
                <span className="font-semibold">{daysLeft} / 14</span>
              </div>
              <div className="h-2 bg-white/20 rounded-full overflow-hidden">
                <div
                  className="h-full bg-white rounded-full transition-all"
                  style={{ width: `${Math.min(100, (daysLeft / 14) * 100)}%` }}
                />
              </div>
            </div>
          )}
        </div>
        <div className="absolute -top-24 -right-24 w-96 h-96 rounded-full bg-blue-400/10 blur-3xl pointer-events-none" />
      </div>

      {/* Status badge row */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
        <StatCard
          label="App status"
          value={app?.status || 'inactive'}
          tone={isActive ? 'emerald' : 'gray'}
        />
        <StatCard
          label="Plan"
          value={planSlug}
          tone="blue"
        />
        <StatCard
          label="Days left"
          value={daysLeft !== null ? `${daysLeft}` : '∞'}
          tone={daysLeft !== null && daysLeft <= 5 ? 'amber' : 'emerald'}
        />
        <StatCard
          label="Active apps"
          value={String((tenant?.activeApps || []).length)}
          tone="purple"
        />
      </div>

      {/* Upgrade CTA */}
      <div className="bg-background rounded-2xl border border-theme-border p-6">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 rounded-xl bg-blue-50 flex items-center justify-center flex-shrink-0">
            <Sparkles className="w-6 h-6 text-blue-600" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-base font-semibold text-theme-text mb-1">
              Upgrade your plan
            </h3>
            <p className="text-sm text-theme-muted mb-4">
              Unlock more employees, advanced payroll, custom reports, and priority support.
            </p>
            <div className="flex flex-wrap gap-2">
              <a
                href={`/apps/${tenantSlug}/${appSlug}/billing/upgrade`}
                onClick={(e) => e.preventDefault()}
                className="inline-flex items-center gap-2 px-4 py-2 bg-blue-500 hover:bg-blue-600 text-white text-sm font-semibold rounded-lg transition"
              >
                View plans
                <ChevronRight className="w-4 h-4" />
              </a>
              <a
                href={`/apps/${tenantSlug}/${appSlug}/billing/contact`}
                onClick={(e) => e.preventDefault()}
                className="inline-flex items-center gap-2 px-4 py-2 border border-theme-border text-theme-text hover:bg-background-alt text-sm font-semibold rounded-lg transition"
              >
                Contact sales
              </a>
            </div>
          </div>
        </div>
      </div>

      {/* Tenant info card */}
      <div className="bg-background rounded-2xl border border-theme-border p-6">
        <h3 className="text-sm font-semibold text-theme-text mb-4 flex items-center gap-2">
          <Building2 className="w-4 h-4 text-theme-muted" />
          Organization
        </h3>
        <div className="grid grid-cols-2 gap-4 text-sm">
          <div>
            <div className="text-xs text-theme-muted mb-0.5">Name</div>
            <div className="font-medium text-theme-text">{info.tenantName || '—'}</div>
          </div>
          <div>
            <div className="text-xs text-theme-muted mb-0.5">Slug</div>
            <div className="font-mono text-theme-text">{info.tenantSlug || '—'}</div>
          </div>
        </div>
      </div>

      {/* Other active apps */}
      {(tenant?.activeApps || []).length > 1 && (
        <div className="bg-background rounded-2xl border border-theme-border p-6">
          <h3 className="text-sm font-semibold text-theme-text mb-4 flex items-center gap-2">
            <CreditCard className="w-4 h-4 text-theme-muted" />
            Other apps in your plan
          </h3>
          <ul className="divide-y divide-theme-border">
            {(tenant.activeApps || [])
              .filter((a) => a.appSlug !== HRMS_APP_SLUG)
              .map((a, i) => (
                <li key={i} className="py-3 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="font-medium text-theme-text capitalize">
                      {a.appSlug.replace('ascentiq-', '').replace(/-/g, ' ')}
                    </div>
                    <div className="text-xs text-theme-muted">
                      {a.planSlug || 'no plan'} · activated {fmtDate(a.activatedAt)}
                    </div>
                  </div>
                  <span className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold uppercase border ${
                    a.status === 'active'
                      ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                      : 'bg-gray-100 text-gray-600 border-gray-200'
                  }`}>
                    {a.status}
                  </span>
                </li>
              ))}
          </ul>
        </div>
      )}

      {error && (
        <div className="p-3 rounded-lg bg-red-50 border border-red-200 text-sm text-red-700 flex items-start gap-2">
          <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}

function StatCard({ label, value, tone = 'blue' }) {
  const TONES = {
    emerald: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    amber:   'bg-amber-50 text-amber-700 border-amber-200',
    red:     'bg-red-50 text-red-700 border-red-200',
    blue:    'bg-blue-50 text-blue-700 border-blue-200',
    purple:  'bg-purple-50 text-purple-700 border-purple-200',
    gray:    'bg-gray-100 text-gray-700 border-gray-200',
  };
  return (
    <div className="bg-background rounded-xl border border-theme-border p-4">
      <div className="text-[11px] uppercase tracking-wide text-theme-muted font-semibold mb-1">
        {label}
      </div>
      <div className={`inline-block px-2 py-0.5 rounded-md text-sm font-bold border capitalize ${TONES[tone]}`}>
        {value}
      </div>
    </div>
  );
}

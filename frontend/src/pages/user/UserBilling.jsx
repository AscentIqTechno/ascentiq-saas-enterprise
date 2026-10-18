import { useEffect, useState } from 'react';
import { Check, Loader2, Lock } from 'lucide-react';
import { paymentApi } from '../../api/paymentApi.js';
import { plansApi } from '../../api/plansApi.js';
import { openRazorpayCheckout } from '../../services/razorpayCheckout.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSubscription } from '../../hooks/useSubscription.js';
import Spinner from '../../components/shared/Spinner.jsx';

const toRupees = (paise) => Math.round((paise || 0) / 100);

export default function UserBilling() {
  const { user } = useAuth();
  const { subscriptions, apps, loading, refetch, trial } = useSubscription();
  const [payments, setPayments] = useState([]);
  const [plans, setPlans] = useState({});
  const [selected, setSelected] = useState({});
  const [billingInterval, setBillingInterval] = useState('month');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);

  // Load payments
  useEffect(() => {
    paymentApi.myPayments()
      .then((res) => setPayments(res?.data?.payments || res?.payments || []))
      .catch(() => {});
  }, []);

  // Load plans
  useEffect(() => {
    plansApi.list()
      .then((res) => {
        const allPlans = res?.data?.plans || res?.plans || [];
        const grouped = {};
        allPlans.forEach((pl) => {
          if (!grouped[pl.productSlug]) grouped[pl.productSlug] = { month: [], year: [] };
          if (grouped[pl.productSlug][pl.interval]) {
            grouped[pl.productSlug][pl.interval].push(pl);
          }
        });
        Object.values(grouped).forEach((g) => {
          g.month.sort((a, b) => a.price - b.price);
          g.year.sort((a, b) => a.price - b.price);
        });
        setPlans(grouped);
      })
      .catch(() => {});
  }, []);

  // Init selection — only trialing apps pre-checked
  useEffect(() => {
    if (!apps.length) return;
    if (Object.keys(selected).length > 0) return;

    const init = {};
    apps.forEach((a) => {
      const sub = subscriptions.find((s) => s.productSlug === a.appSlug);
      init[a.appSlug] = sub?.status === 'trialing';
    });
    setSelected(init);
  }, [apps, subscriptions]);

  const toggle = (slug) => setSelected((s) => ({ ...s, [slug]: !s[slug] }));

  // Status helper
  const getStatus = (app) => {
    const matches = subscriptions.filter((s) => s.productSlug === app.appSlug);
    if (!matches.length) return 'inactive';
    if (matches.some((s) => s.status === 'active')) return 'active';
    if (matches.some((s) => s.status === 'trialing')) return 'trialing';
    return matches[0]?.status || 'inactive';
  };

  // Plan for app at current interval
  const getPlanFor = (productSlug) => {
    const group = plans[productSlug];
    if (!group) return null;
    const list = group[billingInterval] || group.month || [];
    return list[0] || null;
  };

  // Price for app at current interval
  const getPrice = (app) => {
    const plan = getPlanFor(app.appSlug);
    if (plan) return plan.price;
    // Fallback: existing subscription snapshot
    const sub = subscriptions.find((s) => s.productSlug === app.appSlug);
    return sub?.priceSnapshot?.price || 0;
  };

  const selectedApps = apps.filter((a) => selected[a.appSlug] && getStatus(a) === 'trialing');
  const totalPaise = selectedApps.reduce((sum, a) => sum + getPrice(a), 0);

  const trialingApps = apps.filter((a) => getStatus(a) === 'trialing');
  const activeApps = apps.filter((a) => getStatus(a) === 'active');
  const allSubscribed = apps.length > 0 && trialingApps.length === 0;

  const handlePay = async () => {
    if (!selectedApps.length) {
      setError('Select at least one app');
      return;
    }
    setPaying(true);
    setError(null);
    try {
      const items = selectedApps.map((a) => {
        const plan = getPlanFor(a.appSlug);
        return {
          productSlug: a.appSlug,
          planSlug: plan?.slug || a.planSlug,
        };
      });

      const orderRes = await paymentApi.createOrder(items);
      const order = orderRes?.data || orderRes;
      if (!order?.orderId || !order?.keyId) {
        setError('Failed to create payment order');
        return;
      }

      const payment = await openRazorpayCheckout({
        keyId: order.keyId,
        orderId: order.orderId,
        amount: order.amount,
        currency: order.currency,
        name: 'AscentIQ',
        description: `${items.length} app subscription (${billingInterval})`,
        prefill: { name: user?.name, email: user?.email },
      });

      await paymentApi.verify(payment);
      setSuccess('Payment successful! Your subscription is active.');
      await refetch();
      const p = await paymentApi.myPayments();
      setPayments(p?.data?.payments || p?.payments || []);
    } catch (err) {
      setError(err?.message || 'Payment failed');
    } finally {
      setPaying(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-theme-text mb-1">Billing</h1>
        <p className="text-sm text-theme-muted">Manage your subscription and payment history</p>
      </div>

      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>}
      {success && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">{success}</div>}

      {activeApps.length > 0 && (
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5">
          <div className="text-sm font-semibold text-emerald-900 mb-0.5">Active subscription</div>
          <div className="text-xs text-emerald-700">
            {activeApps.length} app{activeApps.length !== 1 ? 's' : ''} subscribed
          </div>
        </div>
      )}

      {trial.active && trialingApps.length > 0 && (
        <div className={'rounded-2xl border p-5 ' + (trial.expiringSoon ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200')}>
          <div className="text-sm font-semibold text-theme-text mb-0.5">
            {trial.expiringSoon ? 'Trial ending soon' : 'Free trial active'}
          </div>
          <div className="text-xs text-theme-muted">
            {trialingApps.length} app{trialingApps.length !== 1 ? 's' : ''} still in trial · {trial.daysLeft} day{trial.daysLeft !== 1 ? 's' : ''} left
          </div>
        </div>
      )}

      {/* Interval Toggle */}
      {!allSubscribed && trialingApps.length > 0 && (
        <div className="flex justify-center">
          <div className="inline-flex bg-background rounded-xl border border-theme-border p-1 shadow-sm">
            <button
              onClick={() => setBillingInterval('month')}
              className={'px-5 py-2 text-sm font-semibold rounded-lg transition ' +
                (billingInterval === 'month' ? 'bg-secondary text-white' : 'text-theme-muted hover:text-theme-text')}
            >
              Monthly
            </button>
            <button
              onClick={() => setBillingInterval('year')}
              className={'px-5 py-2 text-sm font-semibold rounded-lg transition inline-flex items-center gap-2 ' +
                (billingInterval === 'year' ? 'bg-secondary text-white' : 'text-theme-muted hover:text-theme-text')}
            >
              Yearly
              <span className={'text-[10px] font-bold px-1.5 py-0.5 rounded ' +
                (billingInterval === 'year' ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-700')}>
                SAVE 17%
              </span>
            </button>
          </div>
        </div>
      )}

      {/* Apps list */}
      <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border">
          <h2 className="text-base font-semibold text-theme-text">
            {allSubscribed ? 'All apps subscribed' : 'Select apps to subscribe'}
          </h2>
          <p className="text-xs text-theme-muted mt-0.5">
            {allSubscribed
              ? 'You have active subscriptions to all ' + apps.length + ' apps.'
              : trialingApps.length + ' app' + (trialingApps.length !== 1 ? 's' : '') + ' available to subscribe. Already-subscribed apps are shown for reference.'}
          </p>
        </div>

        <div className="divide-y divide-gray-100">
          {apps.map((a) => {
            const status = getStatus(a);
            const isActive = status === 'active';
            const isTrialing = status === 'trialing';
            const price = getPrice(a);
            const isFree = price === 0;
            const isChecked = !!selected[a.appSlug] && isTrialing;

            return (
              <div
                key={a.appSlug}
                onClick={() => { if (!isActive) toggle(a.appSlug); }}
                className={'flex items-center gap-4 px-6 py-4 transition ' +
                  (isActive
                    ? 'bg-background-alt/40'
                    : isChecked
                      ? 'cursor-pointer hover:bg-background-alt'
                      : 'cursor-pointer hover:bg-background-alt opacity-60')}
              >
                {isActive ? (
                  <div className="w-5 h-5 flex items-center justify-center flex-shrink-0">
                    <Check className="w-5 h-5 text-emerald-500" strokeWidth={3} />
                  </div>
                ) : (
                  <div className={'w-5 h-5 rounded-md border-2 flex items-center justify-center flex-shrink-0 transition ' +
                    (isChecked ? 'bg-secondary border-secondary' : 'border-theme-border bg-background')}>
                    {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                  </div>
                )}

                <div
                  className="w-10 h-10 rounded-lg flex items-center justify-center text-xl flex-shrink-0"
                  style={{ backgroundColor: (a.product?.color || '#22C79A') + '15' }}
                >
                  {a.product?.icon || (
                    <span className="text-sm font-bold" style={{ color: a.product?.color || '#22C79A' }}>
                      {(a.product?.name || a.appSlug).charAt(0)}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-theme-text truncate">
                    {a.product?.name || a.appSlug}
                  </div>
                  <div className="text-xs text-theme-muted truncate">
                    {a.planSlug || 'Standard'}
                  </div>
                </div>

                <span className={'hidden sm:inline text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ' +
                  (isActive
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
                    : isTrialing
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-100'
                      : 'bg-background-alt text-theme-muted')}>
                  {isActive ? 'SUBSCRIBED' : status}
                </span>

                <div className="text-right flex-shrink-0 min-w-[100px]">
                  {isActive ? (
                    <div className="text-xs text-theme-muted italic">Already subscribed</div>
                  ) : isFree ? (
                    <div className="text-sm font-semibold text-emerald-600">Free</div>
                  ) : (
                    <div className="text-sm font-semibold text-theme-text">
                      ₹{toRupees(price).toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-theme-muted">/{billingInterval === 'year' ? 'yr' : 'mo'}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        {!allSubscribed && selectedApps.length > 0 && (
          <div className="px-6 py-5 bg-background-alt border-t border-theme-border">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <div className="text-xs text-theme-muted mb-0.5">
                  {selectedApps.length} app{selectedApps.length !== 1 ? 's' : ''} to subscribe
                  {billingInterval === 'year' && <span className="ml-2 text-emerald-600 font-semibold">· Yearly plan</span>}
                </div>
                <div className="text-2xl font-bold text-theme-text">
                  ₹{toRupees(totalPaise).toLocaleString('en-IN')}
                  <span className="text-sm font-normal text-theme-muted">/{billingInterval === 'year' ? 'yr' : 'mo'}</span>
                </div>
              </div>
              <button
                onClick={handlePay}
                disabled={paying}
                className="inline-flex items-center gap-2 px-6 py-3 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-50 transition"
              >
                {paying && <Loader2 className="w-4 h-4 animate-spin" />}
                {paying ? 'Processing…' : 'Pay ₹' + toRupees(totalPaise).toLocaleString('en-IN') + '/' + (billingInterval === 'year' ? 'yr' : 'mo')}
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Payment history */}
      <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border">
          <h2 className="text-base font-semibold text-theme-text">Payment history</h2>
        </div>
        {payments.length === 0 ? (
          <div className="p-8 text-center text-sm text-theme-muted">No payments yet</div>
        ) : (
          <table className="w-full">
            <thead className="bg-background-alt border-b border-theme-border">
              <tr>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Date</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Amount</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Status</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">Payment ID</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100">
              {payments.map((p) => (
                <tr key={p._id || p.id}>
                  <td className="px-6 py-4 text-xs text-theme-muted">
                    {new Date(p.createdAt).toLocaleDateString('en-IN')}
                  </td>
                  <td className="px-6 py-4 text-sm font-semibold text-theme-text">
                    ₹{toRupees(p.amount).toLocaleString('en-IN')}
                  </td>
                  <td className="px-6 py-4">
                    <span className={'text-[10px] font-bold uppercase px-2 py-1 rounded-full ' +
                      (p.status === 'captured' ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100' : 'bg-background-alt text-theme-muted')}>
                      {p.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 text-xs text-theme-muted font-mono">
                    {p.gatewayPaymentId?.slice(0, 24) || '—'}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}

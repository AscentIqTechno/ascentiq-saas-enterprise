import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Check, Loader2, Lock } from 'lucide-react';
import { paymentApi } from '../../api/paymentApi.js';
import { plansApi } from '../../api/plansApi.js';
import { openRazorpayCheckout } from '../../services/razorpayCheckout.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useSubscription } from '../../hooks/useSubscription.js';
import { useLanguage } from '../../context/LanguageContext.jsx';
import Spinner from '../../components/shared/Spinner.jsx';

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

export default function UserBilling() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const { user } = useAuth();
  const { subscriptions, apps, loading, refetch, trial } = useSubscription();
  const [payments, setPayments] = useState([]);
  const [plans, setPlans] = useState({});
  const [selected, setSelected] = useState({});
  const [billingInterval, setBillingInterval] = useState('month');
  const [paying, setPaying] = useState(false);
  const [error, setError] = useState(null);
  const [success, setSuccess] = useState(null);
  const [dbMode, setDbMode] = useState('platform');
  const [dbUri, setDbUri] = useState('');

  useEffect(() => {
    paymentApi.myPayments()
      .then((res) => setPayments(res?.data?.payments || res?.payments || []))
      .catch(() => {});
  }, []);

  useEffect(() => {
    plansApi.list({ locale })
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
  }, [locale]);

  useEffect(() => {
    if (!apps.length) return;
    if (Object.keys(selected).length > 0) return;

    const init = {};
    apps.forEach((a) => {
      const sub = subscriptions.find((s) => s.productSlug === a.appSlug);
      const st = a.status || sub?.status || 'inactive';
      init[a.appSlug] = st === 'trialing' || st === 'expired' || (st === 'inactive' && !sub);
    });
    setSelected(init);
  }, [apps, subscriptions]);

  const toggle = (slug) => setSelected((s) => ({ ...s, [slug]: !s[slug] }));

  const getStatus = (app) => {
    const matches = subscriptions.filter((s) => s.productSlug === app.appSlug);
    if (!matches.length) return 'inactive';
    if (matches.some((s) => s.status === 'active')) return 'active';
    if (matches.some((s) => s.status === 'trialing')) return 'trialing';
    return matches[0]?.status || 'inactive';
  };

  const getPlanFor = (productSlug) => {
    const group = plans[productSlug];
    if (!group) return null;
    const list = group[billingInterval] || group.month || [];
    return list[0] || null;
  };

  const getPrice = (app) => {
    const plan = getPlanFor(app.appSlug);
    if (plan) return plan.price;
    const sub = subscriptions.find((s) => s.productSlug === app.appSlug);
    return sub?.priceSnapshot?.price || 0;
  };

  const getPlanName = (appSlug, planSlug) => {
    const group = plans[appSlug];
    if (!group) return planSlug || t('billing.standard');
    const all = [...(group.month || []), ...(group.year || [])];
    const found = all.find((pl) => pl.slug === planSlug);
    return found?.name || planSlug || t('billing.standard');
  };


  const selectedApps = apps.filter((a) => selected[a.appSlug] && getStatus(a) !== 'active');
  const totalPaise = selectedApps.reduce((sum, a) => sum + getPrice(a), 0);

  const trialingApps = apps.filter((a) => getStatus(a) === 'trialing');
  const activeApps = apps.filter((a) => getStatus(a) === 'active');
  const allSubscribed = apps.length > 0 && trialingApps.length === 0;

  const handlePay = async () => {
    if (!selectedApps.length) return;
    if (dbMode === 'byodb' && !/^mongodb(\+srv)?:\/\//.test(dbUri.trim())) {
      setError(t('billing.dbInvalidUri'));
      return;
    }
    setPaying(true);
    setError(null);
    setSuccess(null);

    try {
      const products = selectedApps.map((a) => {
        const plan = getPlanFor(a.appSlug);
        return { productSlug: a.appSlug, planSlug: plan?.slug || null };
      });

      const orderRes = await paymentApi.createOrder({ products, tenantId: user?.activeTenantId, dbMode, dbUri: dbMode === 'byodb' ? dbUri.trim() : '' });

      // Normalize backend response: { data: { order, key } } or { orderId, amount, keyId }
      const payload = orderRes?.data || orderRes || {};
      const orderObj = payload.order || payload;
      const orderId = orderObj.id || orderObj.orderId || payload.orderId;
      const amount = orderObj.amount ?? payload.amount;
      const currency = orderObj.currency || payload.currency || 'INR';
      const keyId = payload.key || payload.keyId || orderObj.key;

      if (!orderId || !keyId) {
        throw new Error('Failed to create payment order (missing key or orderId)');
      }

      const result = await openRazorpayCheckout({
        keyId,
        orderId,
        amount,
        currency,
        name: 'AscentIQ',
        description: 'Subscription',
        prefill: {
          name: user?.name || '',
          email: user?.email || '',
          contact: user?.phone || '',
        },
      });

      // result = { orderId, paymentId, signature }
      await paymentApi.verifyPayment({
        razorpay_order_id: result.orderId,
        razorpay_payment_id: result.paymentId,
        razorpay_signature: result.signature,
      });

      setSuccess('Payment successful! Your subscriptions are now active.');
      await refetch?.();
      setPaying(false);
    } catch (err) {
      setError(err?.response?.data?.message || err?.message || 'Payment failed');
      setPaying(false);
    }
  };

  if (loading) return <div className="py-20 flex justify-center"><Spinner size="lg" /></div>;

  return (
    <div className="max-w-5xl mx-auto space-y-6">
      <div>
        <h1 className="text-3xl font-bold text-theme-text mb-1">{t('billing.title')}</h1>
        <p className="text-sm text-theme-muted">{t('billing.subtitle')}</p>
      </div>

      {error && <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-sm text-red-700">{error}</div>}
      {success && <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-sm text-emerald-700">{success}</div>}

      {activeApps.length > 0 && (
        <div className="bg-emerald-50 rounded-2xl border border-emerald-200 p-5">
          <div className="text-sm font-semibold text-emerald-900 mb-0.5">{t('billing.activeSubscription')}</div>
          <div className="text-xs text-emerald-700">
            {activeApps.length === 1
              ? t('billing.appSubscribedOne')
              : t('billing.appsSubscribed', { count: activeApps.length })}
          </div>
        </div>
      )}

      {trial.active && trialingApps.length > 0 && (
        <div className={'rounded-2xl border p-5 ' + (trial.expiringSoon ? 'bg-red-50 border-red-200' : 'bg-blue-50 border-blue-200')}>
          <div className="text-sm font-semibold text-theme-text mb-0.5">
            {trial.expiringSoon ? t('billing.trialEndingSoon') : t('billing.freeTrialActive')}
          </div>
          <div className="text-xs text-theme-muted">
            {trialingApps.length === 1
              ? t('billing.appsInTrialOne', { days: trial.daysLeft })
              : trial.daysLeft === 1
                ? t('billing.appsInTrialSingle', { count: trialingApps.length })
                : t('billing.appsInTrial', { count: trialingApps.length, days: trial.daysLeft })}
          </div>
        </div>
      )}

      {!allSubscribed && trialingApps.length > 0 && (
        <div className="flex justify-center">
          <div className="inline-flex bg-background rounded-xl border border-theme-border p-1 shadow-sm">
            <button
              onClick={() => setBillingInterval('month')}
              className={'px-5 py-2 text-sm font-semibold rounded-lg transition ' +
                (billingInterval === 'month' ? 'bg-secondary text-white' : 'text-theme-muted hover:text-theme-text')}
            >
              {t('billing.monthly')}
            </button>
            <button
              onClick={() => setBillingInterval('year')}
              className={'px-5 py-2 text-sm font-semibold rounded-lg transition inline-flex items-center gap-2 ' +
                (billingInterval === 'year' ? 'bg-secondary text-white' : 'text-theme-muted hover:text-theme-text')}
            >
              {t('billing.yearly')}
              <span className={'text-[10px] font-bold px-1.5 py-0.5 rounded ' +
                (billingInterval === 'year' ? 'bg-emerald-500 text-white' : 'bg-emerald-50 text-emerald-700')}>
                {t('billing.save17')}
              </span>
            </button>
          </div>
        </div>
      )}

      <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border">
          <h2 className="text-base font-semibold text-theme-text">
            {allSubscribed ? t('billing.allSubscribed') : t('billing.selectApps')}
          </h2>
          <p className="text-xs text-theme-muted mt-0.5">
            {allSubscribed
              ? t('billing.allSubscribedDesc', { count: apps.length })
              : trialingApps.length === 1
                ? t('billing.selectAppsDescOne')
                : t('billing.selectAppsDesc', { count: trialingApps.length })}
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
            const lp = localizeProduct(a.product, locale);
            const name = lp?.name || a.appSlug;
            const color = lp?.color || '#22C79A';
            const icon = lp?.icon;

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
                  style={{ backgroundColor: color + '15' }}
                >
                  {icon || (
                    <span className="text-sm font-bold" style={{ color }}>
                      {name.charAt(0)}
                    </span>
                  )}
                </div>

                <div className="flex-1 min-w-0">
                  <div className="text-sm font-semibold text-theme-text truncate">{name}</div>
                  <div className="text-xs text-theme-muted truncate">
                    {getPlanName(a.appSlug, a.planSlug)}
                  </div>
                </div>

                <span className={'hidden sm:inline text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-full ' +
                  (isActive
                    ? 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-100'
                    : isTrialing
                      ? 'bg-blue-50 text-blue-700 ring-1 ring-blue-100'
                      : 'bg-background-alt text-theme-muted')}>
                  {isActive ? t('billing.subscribed') : status}
                </span>

                <div className="text-right flex-shrink-0 min-w-[100px]">
                  {isActive ? (
                    <div className="text-xs text-theme-muted italic">{t('billing.alreadySubscribed')}</div>
                  ) : isFree ? (
                    <div className="text-sm font-semibold text-emerald-600">{t('billing.free')}</div>
                  ) : (
                    <div className="text-sm font-semibold text-theme-text">
                      ₹{toRupees(price).toLocaleString('en-IN')}
                      <span className="text-xs font-normal text-theme-muted">/{billingInterval === 'year' ? t('billing.perYear') : t('billing.perMonth')}</span>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>

        
        {!allSubscribed && selectedApps.length > 0 && (
          <div className="px-6 py-5 border-t border-theme-border bg-background-alt/20">
            <div className="text-sm font-semibold text-theme-text mb-1">{t('billing.dbStorageTitle')}</div>
            <p className="text-xs text-theme-muted mb-3">{t('billing.dbStorageSubtitle')}</p>

            <label className="flex items-start gap-2.5 mb-2 cursor-pointer">
              <input
                type="radio"
                name="dbMode"
                value="platform"
                checked={dbMode === 'platform'}
                onChange={() => setDbMode('platform')}
                className="mt-0.5"
              />
              <span className="text-sm text-theme-text">
                <strong>{t('billing.dbManagedTitle')}</strong>{' '}
                <span className="text-xs text-theme-muted">{t('billing.dbManagedBadge')}</span>
                <div className="text-xs text-theme-muted">{t('billing.dbManagedDesc')}</div>
              </span>
            </label>

            <label className="flex items-start gap-2.5 cursor-pointer">
              <input
                type="radio"
                name="dbMode"
                value="byodb"
                checked={dbMode === 'byodb'}
                onChange={() => setDbMode('byodb')}
                className="mt-0.5"
              />
              <span className="text-sm text-theme-text">
                <strong>{t('billing.dbOwnTitle')}</strong>
                <div className="text-xs text-theme-muted">{t('billing.dbOwnDesc')}</div>
              </span>
            </label>

            {dbMode === 'byodb' && (
              <div className="mt-3">
                <label className="block text-xs font-medium text-theme-text mb-1">{t('billing.dbUriLabel')}</label>
                <input
                  type="text"
                  placeholder={t('billing.dbUriPlaceholder')}
                  value={dbUri}
                  onChange={(e) => setDbUri(e.target.value)}
                  className="w-full px-3 py-2 text-sm rounded-lg border border-theme-border bg-background text-theme-text font-mono"
                />
                <div className="text-[11px] text-theme-muted mt-1">{t('billing.dbUriHint')}</div>
              </div>
            )}
          </div>
        )}

{!allSubscribed && selectedApps.length > 0 && (
          <div className="px-6 py-5 bg-background-alt border-t border-theme-border">
            <div className="flex items-center justify-between gap-4 flex-wrap">
              <div>
                <div className="text-xs text-theme-muted mb-0.5">
                  {selectedApps.length === 1
                    ? t('billing.appToSubscribeOne')
                    : t('billing.appsToSubscribe', { count: selectedApps.length })}
                  {billingInterval === 'year' && <span className="ml-2 text-emerald-600 font-semibold">· {t('billing.yearlyPlan')}</span>}
                </div>
                <div className="text-2xl font-bold text-theme-text">
                  ₹{toRupees(totalPaise).toLocaleString('en-IN')}
                  <span className="text-sm font-normal text-theme-muted">/{billingInterval === 'year' ? t('billing.perYear') : t('billing.perMonth')}</span>
                </div>
              </div>
              <button
                onClick={handlePay}
                disabled={paying}
                className="inline-flex items-center gap-2 px-6 py-3 bg-secondary hover:bg-secondary/90 text-white text-sm font-semibold rounded-xl disabled:opacity-50 transition"
              >
                {paying && <Loader2 className="w-4 h-4 animate-spin" />}
                {paying
                  ? t('billing.processing')
                  : t('billing.pay', {
                      amount: toRupees(totalPaise).toLocaleString('en-IN'),
                      interval: billingInterval === 'year' ? t('billing.perYear') : t('billing.perMonth'),
                    })}
              </button>
            </div>
          </div>
        )}
      </div>

      <div className="bg-background rounded-2xl border border-theme-border shadow-sm overflow-hidden">
        <div className="px-6 py-4 border-b border-theme-border">
          <h2 className="text-base font-semibold text-theme-text">{t('billing.paymentHistory')}</h2>
        </div>
        {payments.length === 0 ? (
          <div className="p-8 text-center text-sm text-theme-muted">{t('billing.noPayments')}</div>
        ) : (
          <table className="w-full">
            <thead className="bg-background-alt border-b border-theme-border">
              <tr>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('billing.date')}</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('billing.amount')}</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('billing.status')}</th>
                <th className="text-left text-xs font-semibold text-theme-muted uppercase tracking-wider px-6 py-3">{t('billing.paymentId')}</th>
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
                      {t('billing.status' + p.status.charAt(0).toUpperCase() + p.status.slice(1).toLowerCase(), p.status)}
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

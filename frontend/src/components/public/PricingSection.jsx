import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check } from 'lucide-react';
import { useTranslation } from 'react-i18next';
import { productsApi } from '../../api/productsApi.js';
import { plansApi } from '../../api/plansApi.js';
import { usePublicConfig } from '../../hooks/usePublicConfig.js';
import { useAuth } from '../../hooks/useAuth.js';
import { useLanguage } from '../../context/LanguageContext.jsx';

const toRupees = (paise) => Math.round((paise || 0) / 100);

export default function PricingSection() {
  const { t } = useTranslation();
  const { locale } = useLanguage();
  const [products, setProducts] = useState([]);
  const [plans, setPlans] = useState({});
  const [selected, setSelected] = useState({});
  const [billingInterval, setBillingInterval] = useState('month');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const { flags } = usePublicConfig();
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();

  useEffect(() => {
    setLoading(true);
    Promise.all([productsApi.list({ locale }), plansApi.list({ locale })])
      .then(([prodRes, planRes]) => {
        const cats = prodRes?.data?.categories || prodRes?.categories || [];
        const flat = cats.flatMap((c) => (c.products || []).map((p) => ({ ...p, categoryName: c.name })));
        const available = flat.filter((p) => p.status === 'available');
        setProducts(available);

        const allPlans = planRes?.data?.plans || planRes?.plans || [];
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

        const initial = {};
        available.forEach((p) => { initial[p.slug] = true; });
        setSelected(initial);
      })
      .catch((err) => setError(err?.message || 'Failed'))
      .finally(() => setLoading(false));
  }, [locale]);

  const toggle = (slug) => setSelected((s) => ({ ...s, [slug]: !s[slug] }));

  const getPlanFor = (slug) => {
    const group = plans[slug];
    if (!group) return null;
    const list = group[billingInterval] || group.month || [];
    return list[0] || null;
  };

  const selectedProducts = products.filter((p) => selected[p.slug]);
  const totalPaise = selectedProducts.reduce((sum, p) => {
    const plan = getPlanFor(p.slug);
    return sum + (plan?.price || 0);
  }, 0);

  const freeMode = flags?.freeMode;
  const trialDays = flags?.trialDays || 14;

  const handleStart = () => {
    if (!selectedProducts.length) {
      setError(t('pricing.selectError'));
      return;
    }
    sessionStorage.setItem('pricing_selection', JSON.stringify(
      selectedProducts.map((p) => {
        const plan = getPlanFor(p.slug);
        return { productSlug: p.slug, planSlug: plan?.slug || null };
      })
    ));
    if (!isAuthenticated) return navigate('/signup');
    navigate('/dashboard/billing');
  };

  if (loading) {
    return (
      <section className="py-20 bg-background-alt" id="pricing">
        <div className="max-w-6xl mx-auto px-6 text-center text-theme-muted">{t('pricing.loading')}</div>
      </section>
    );
  }

  const priceLabel = billingInterval === 'year' ? t('pricing.perYear') : t('pricing.perMonth');

  return (
    <section className="py-20 bg-background-alt" id="pricing">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center mb-10">
          <h2 className="text-3xl md:text-4xl font-bold text-theme-text mb-3">
            {freeMode ? t('pricing.allFree') : t('pricing.tryFree', { days: trialDays })}
          </h2>
          <p className="text-theme-muted max-w-2xl mx-auto">
            {freeMode ? t('pricing.freeModeDesc') : t('pricing.tryFreeDesc')}
          </p>
        </div>

        {!freeMode && (
          <div className="flex justify-center mb-10">
            <div className="inline-flex bg-background rounded-xl border border-theme-border p-1 shadow-sm">
              <button
                onClick={() => setBillingInterval('month')}
                className={'px-6 py-2.5 text-sm font-semibold rounded-lg transition ' + (billingInterval === 'month' ? 'theme-primary text-white' : 'text-theme-muted hover:text-theme-text')}
              >
                {t('pricing.monthly')}
              </button>
              <button
                onClick={() => setBillingInterval('year')}
                className={'px-6 py-2.5 text-sm font-semibold rounded-lg transition inline-flex items-center gap-2 ' + (billingInterval === 'year' ? 'theme-primary text-white' : 'text-theme-muted hover:text-theme-text')}
              >
                {t('pricing.yearly')}
                <span className={'text-[10px] font-bold px-1.5 py-0.5 rounded ' + (billingInterval === 'year' ? 'theme-primary text-white' : 'theme-bg-alt theme-primary-text')}>
                  {t('pricing.save')}
                </span>
              </button>
            </div>
          </div>
        )}

        {error && (
          <div className="max-w-2xl mx-auto mb-6 p-3 rounded-xl bg-red-50 border border-red-100 text-sm text-red-700">
            {error}
          </div>
        )}

        {products.length === 0 && (
          <div className="text-center text-sm text-theme-muted py-8">{t('pricing.noProducts')}</div>
        )}

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-4 mb-10">
          {products.map((p) => {
            const isChecked = !!selected[p.slug];
            const plan = getPlanFor(p.slug);
            const price = plan?.price || 0;
            const isFree = price === 0;

            return (
              <div
                key={p.slug}
                onClick={() => toggle(p.slug)}
                className={'bg-background rounded-2xl border-2 p-5 cursor-pointer transition ' + (isChecked ? 'border-secondary shadow-lg' : 'border-theme-border hover:border-theme-border')}
              >
                <div className="flex items-start justify-between mb-3">
                  <div className="text-3xl">{p.icon || '📦'}</div>
                  <div className={'w-6 h-6 rounded-md border-2 flex items-center justify-center transition ' + (isChecked ? 'theme-primary border-transparent' : 'border-theme-border')}>
                    {isChecked && <Check className="w-3.5 h-3.5 text-white" strokeWidth={3} />}
                  </div>
                </div>
                <h3 className="font-bold text-theme-text mb-1">{p.name}</h3>
                <p className="text-xs text-theme-muted mb-3 line-clamp-2">{p.tagline}</p>

                <div className="flex items-baseline gap-1.5">
                  {isFree ? (
                    <span className="text-xl font-bold theme-primary-text">{t('pricing.free')}</span>
                  ) : (
                    <>
                      <span className="text-xl font-bold text-theme-text">₹{toRupees(price).toLocaleString('en-IN')}</span>
                      <span className="text-xs text-theme-muted">/{priceLabel}</span>
                    </>
                  )}
                </div>

                {billingInterval === 'year' && !isFree && (
                  <div className="text-[10px] font-semibold theme-primary-text mt-1">
                    {t('pricing.saveVs')}
                  </div>
                )}

                <div className="text-xs text-theme-muted mt-2">{p.categoryName}</div>
              </div>
            );
          })}
        </div>

        {!freeMode && products.length > 0 && (
          <div className="max-w-xl mx-auto bg-background rounded-2xl border border-theme-border p-6 shadow-sm">
            <div className="flex items-baseline justify-between mb-4">
              <span className="text-sm text-theme-muted">
                {selectedProducts.length === 1
                  ? t('pricing.selectedOne')
                  : t('pricing.selected', { count: selectedProducts.length })}
              </span>
              <div className="text-3xl font-bold text-theme-text">
                ₹{toRupees(totalPaise).toLocaleString('en-IN')}
                <span className="text-sm font-normal text-theme-muted">/{priceLabel}</span>
              </div>
            </div>
            <button
              onClick={handleStart}
              disabled={selectedProducts.length === 0}
              className="w-full py-3 text-white font-semibold rounded-xl transition disabled:opacity-50 theme-primary theme-primary-hover"
            >
              {isAuthenticated ? t('pricing.startTrialAuth', { days: trialDays }) : t('pricing.startTrial')}
            </button>
            <p className="text-xs text-theme-muted text-center mt-3">
              {t('pricing.noCard')}
            </p>
          </div>
        )}

        {freeMode && (
          <div className="max-w-xl mx-auto theme-bg-alt rounded-2xl border theme-border p-6 text-center">
            <div className="theme-primary-text font-semibold mb-1">{t('pricing.freeModeActive')}</div>
            <p className="text-sm theme-primary-text">{t('pricing.freeModeText')}</p>
          </div>
        )}
      </div>
    </section>
  );
}

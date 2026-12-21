import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { safeArray } from '../../utils/format.js';

function ProductRow({ product = {} }) {
  const { t } = useTranslation();
  const isExternal = !!product?.external;
  const href = product?.href || (isExternal ? '#' : `/product/${product?.slug}`);
  const color = product?.color || '#22C79A';
  const isComingSoon = product?.status === 'soon';

  const Inner = (
    <div className="flex items-center gap-5 p-5 rounded-2xl hover:bg-slate-50 border border-transparent hover:border-slate-200 transition-colors group">
      <div
        className="flex-shrink-0 w-14 h-14 rounded-xl flex items-center justify-center text-2xl"
        style={{ background: `${color}15` }}
      >
        {product?.icon || '📦'}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center gap-2 mb-0.5">
          <h3 className="text-base font-semibold text-slate-900 group-hover:text-emerald-600 transition">
            {product?.name}
          </h3>
          {isComingSoon && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
              {t('products.soon')}
            </span>
          )}
          {product?.badge && !isComingSoon && (
            <span className="text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              {product.badge}
            </span>
          )}
        </div>
        <p className="text-sm text-slate-500 truncate">
          {product?.tagline || product?.description || ''}
        </p>
      </div>

      <div className="hidden sm:flex items-center gap-4">
        <span className="text-sm text-slate-500">
          {product?.pricingLabel || (isComingSoon ? '—' : t('products.free'))}
        </span>
        <span className="text-slate-300 group-hover:text-emerald-500 group-hover:translate-x-1 transition-all text-lg">→</span>
      </div>
    </div>
  );

  return isExternal ? <a href={href} target="_blank" rel="noopener noreferrer" className="block">{Inner}</a> : <Link to={href} className="block">{Inner}</Link>;
}

export default function ProductGrid({ categories = [] }) {
  const { t } = useTranslation();
  const safeCategories = safeArray(categories);
  if (safeCategories.length === 0) return null;

  return (
    <section id="products" className="py-24 bg-white">
      <div className="max-w-5xl mx-auto px-6">
        <div className="text-center mb-16">
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-slate-900 mb-4">
            {t('products.heading')}
          </h2>
          <p className="text-lg text-slate-500">
            {t('products.subheading')}
          </p>
        </div>

        <div className="space-y-12">
          {safeCategories.map((cat) => (
            <div key={cat._id}>
              <h3 className="text-xl font-bold text-slate-900 flex items-center gap-3 mb-4">
                <span className="text-2xl">{cat.icon || '📦'}</span>
                {cat.name}
                <span className="text-sm text-slate-400 font-medium">{cat.products?.length}</span>
              </h3>
              <div className="space-y-2">
                {safeArray(cat.products).map((prod) => (
                  <ProductRow key={prod._id || prod.slug || prod.name} product={prod} />
                ))}
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

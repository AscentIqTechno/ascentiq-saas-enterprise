import { safeArray } from '../../utils/format.js';

export default function Features({ features = {} }) {
  const items = safeArray(features?.items);
  if (items.length === 0) return null;

  return (
    <section id="features" className="py-24 md:py-32 bg-background-alt/50">
      <div className="max-w-7xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-sm font-semibold text-primary uppercase tracking-widest mb-4">
            {features?.tag || 'Platform Features'}
          </p>
          <h2 className="text-4xl md:text-5xl font-bold text-theme-text tracking-tight">
            {features?.title || 'Everything you need'}
          </h2>
          {features?.subtitle && (
            <p className="mt-5 text-lg text-theme-muted leading-relaxed">{features.subtitle}</p>
          )}
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((item, i) => (
            <div
              key={i}
              className="group relative bg-background rounded-2xl p-7 border border-theme-border hover:border-emerald-200 hover:shadow-xl hover:shadow-emerald-100/50 hover:-translate-y-1 transition-all duration-300"
            >
              <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-background-alt to-background-alt flex items-center justify-center text-3xl mb-5 group-hover:scale-110 transition-transform">
                {item?.icon || '✨'}
              </div>
              <h3 className="text-lg font-bold text-theme-text mb-2">
                {item?.title || 'Feature'}
              </h3>
              <p className="text-sm text-theme-muted leading-relaxed">
                {item?.description || ''}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

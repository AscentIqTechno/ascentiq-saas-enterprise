import { Link } from 'react-router-dom';

export default function Hero({ hero = {}, brand = {} }) {
  const slides = hero?.slides ?? [];
  const first = slides?.[0] ?? {};
  const title = first?.title || 'Build anything online.\nOne platform. Zero code.';
  const subtitle =
    first?.subtitle ||
    'Launch websites, manage teams, track projects, and grow leads — from one login.';
  const cta = first?.cta ?? { label: 'Start Free', href: '/signup' };
  const secondary = first?.secondaryCta ?? { label: 'Explore Products', href: '#products' };

  const backgroundImage = first?.backgroundImage || hero?.backgroundImage || '';
  const hasBg = typeof backgroundImage === 'string' && backgroundImage.trim().length > 0;

  const lines = title.split('\n');
  const [line1, line2] = lines;

  return (
    <section className="relative overflow-hidden pt-32 md:pt-48 pb-28 md:pb-44 bg-[#0a0a0a]">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background:
            'radial-gradient(ellipse 60% 50% at 50% 0%, rgba(52,211,153,0.18) 0%, rgba(10,10,10,0) 70%)',
        }}
      />

      <div
        aria-hidden="true"
        className="absolute inset-0 opacity-[0.08]"
        style={{
          backgroundImage: 'radial-gradient(circle at 1px 1px, #ffffff 1px, transparent 0)',
          backgroundSize: '32px 32px',
          maskImage: 'radial-gradient(ellipse at center, black 40%, transparent 75%)',
          WebkitMaskImage: 'radial-gradient(ellipse at center, black 40%, transparent 75%)',
        }}
      />

      {hasBg && (
        <>
          <img src={backgroundImage} alt="" className="absolute inset-0 w-full h-full object-cover" />
          <div className="absolute inset-0 bg-[#0a0a0a]/85" />
        </>
      )}

      <div className="relative max-w-5xl mx-auto px-6 text-center">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white/5 border border-white/10 text-xs font-medium mb-10 backdrop-blur">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400" />
          <span className="text-white font-semibold">New:</span>
          <span className="text-white/70">AI Builder just launched</span>
          <span className="text-white/40">→</span>
        </div>

        <h1 className="text-5xl md:text-7xl lg:text-[5.5rem] font-black tracking-[-0.03em] leading-[0.95]">
          <span className="block text-white">{line1 || 'Build anything'}</span>
          {line2 && (
            <span className="block mt-2">
              <span className="text-emerald-400">{line2.replace(/\.$/, '')}</span>
              <span className="text-emerald-400">.</span>
            </span>
          )}
        </h1>

        <p className="mt-8 text-lg md:text-xl leading-relaxed max-w-2xl mx-auto text-white/60">
          {subtitle}
        </p>

        <div className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to={cta?.href || '/signup'}
            className="group inline-flex items-center gap-2 px-8 py-4 bg-emerald-400 hover:bg-emerald-300 text-[#0a0a0a] text-[15px] font-bold rounded-full transition-all shadow-[0_8px_32px_rgba(52,211,153,0.3)]"
          >
            {cta?.label || 'Start Free'}
            <span className="group-hover:translate-x-0.5 transition-transform">→</span>
          </Link>
          <a
            href={secondary?.href || '#products'}
            className="inline-flex items-center gap-2 px-8 py-4 text-white hover:text-emerald-400 text-[15px] font-semibold transition"
          >
            {secondary?.label || 'Explore Products'}
            <span className="text-white/40">↗</span>
          </a>
        </div>

        <p className="mt-10 text-sm text-white/40">
          Free forever plan · No credit card · Setup in 60 seconds
        </p>
      </div>
    </section>
  );
}

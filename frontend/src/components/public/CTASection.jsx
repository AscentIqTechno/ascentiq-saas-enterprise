import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function CTASection({ contact = {} }) {
  const { t } = useTranslation();
  return (
    <section className="py-24 bg-[#0a0a0a] border-t border-white/5">
      <div className="max-w-4xl mx-auto px-6 text-center">
        <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white mb-6">
          {contact?.title || t('cta.title')}
        </h2>
        <p className="text-lg text-white/60 mb-10">
          {contact?.ctaText || t('cta.subtitle')}
        </p>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
          <Link
            to="/signup"
            className="group inline-flex items-center gap-2 px-8 py-4 bg-emerald-400 hover:bg-emerald-300 text-[#0a0a0a] text-[15px] font-bold rounded-full transition-all shadow-[0_8px_32px_rgba(52,211,153,0.3)]"
          >
            {t('nav.startFree')}
            <span className="group-hover:translate-x-0.5 transition-transform">→</span>
          </Link>
          <a
            href={`mailto:${contact?.details?.email || contact?.email || 'sales@ascentiq.com'}`}
            className="inline-flex items-center gap-2 px-8 py-4 text-white hover:text-emerald-400 text-[15px] font-semibold transition"
          >
            {t('cta.talkToSales')}
          </a>
        </div>
      </div>
    </section>
  );
}

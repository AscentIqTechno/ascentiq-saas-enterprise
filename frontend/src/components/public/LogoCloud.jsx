import { useTranslation } from 'react-i18next';

export default function LogoCloud() {
  const { t } = useTranslation();
  const logos = ['Stripe', 'Linear', 'Vercel', 'Notion', 'Figma', 'Loom'];

  return (
    <section className="relative py-16 bg-[#0a0a0a]">
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <p className="text-center text-sm font-medium text-white/50 mb-10 uppercase tracking-widest">
          {t('logoCloud.heading')}
        </p>
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 items-center">
          {logos.map((name) => (
            <div
              key={name}
              className="text-center text-lg font-bold text-white/40 hover:text-emerald-400 transition-colors duration-300 tracking-tight"
            >
              {name}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

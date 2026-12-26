import { useTranslation } from 'react-i18next';

export default function HowItWorks({ steps }) {
  const { t } = useTranslation();
  const i18nSteps = t('howItWorks.steps', { returnObjects: true });
  const displaySteps = steps && steps.length > 0
    ? steps
    : (Array.isArray(i18nSteps) ? i18nSteps : []);

  return (
    <section className="relative py-32 md:py-40 bg-[#0a0a0a]">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-4">
            {t('howItWorks.tag')}
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            {t('howItWorks.title')}
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-12 md:gap-16">
          {displaySteps.map((step, i) => (
            <div key={i} className="relative">
              <div className="text-6xl font-black text-white/10 mb-6 tracking-tighter">
                {step.n || `0${i + 1}`}
              </div>
              <h3 className="text-xl font-bold text-white mb-3">{step.title}</h3>
              <p className="text-white/60 leading-relaxed">{step.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function HowItWorks({ steps }) {
  // Only use fallback if steps are completely missing from CMS
  const displaySteps = steps && steps.length > 0 ? steps : [
    { n: '01', title: 'Create your account', description: 'Sign up in 30 seconds. No credit card required.' },
    { n: '02', title: 'Activate your apps', description: 'Pick what you need — HRMS, Builder, Jira, or all of them.' },
    { n: '03', title: 'Start building', description: 'Launch websites, manage teams, close deals. All from one dashboard.' },
  ];

  return (
    <section className="relative py-32 md:py-40 bg-[#0a0a0a]">
      <div className="max-w-6xl mx-auto px-6 relative z-10">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <p className="text-sm font-bold text-emerald-400 uppercase tracking-widest mb-4">
            How it works
          </p>
          <h2 className="text-4xl md:text-5xl font-black text-white tracking-tight">
            From zero to live in minutes
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-12 md:gap-16">
          {displaySteps.map((step, i) => (
            <div key={i} className="relative">
              <div className="text-6xl font-black text-white/10 mb-6 tracking-tighter">
                {step.n || `0${i + 1}`}
              </div>
              <h3 className="text-xl font-bold text-white mb-3">
                {step.title}
              </h3>
              <p className="text-white/60 leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
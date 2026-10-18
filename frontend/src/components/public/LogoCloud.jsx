export default function LogoCloud() {
  const logos = [
    'Stripe', 'Linear', 'Vercel', 'Notion', 'Figma', 'Loom',
  ];

  return (
    // Added bg-[#0a0a0a] so it matches the Hero and Features exactly
    <section className="relative py-16 bg-[#0a0a0a]">
      <div className="relative z-10 max-w-6xl mx-auto px-6">
        <p className="text-center text-sm font-medium text-white/50 mb-10 uppercase tracking-widest">
          Trusted by fast-growing teams
        </p>
        
        <div className="grid grid-cols-2 md:grid-cols-6 gap-8 items-center">
          {logos.map((name) => (
            <div
              key={name}
              // Matched text colors to blend seamlessly with the dark background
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
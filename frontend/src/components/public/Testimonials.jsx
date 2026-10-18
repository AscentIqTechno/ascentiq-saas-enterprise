export default function Testimonials({ testimonials }) {
  const displayQuotes = testimonials && testimonials.length > 0 ? testimonials : [
    { text: 'We replaced 4 tools with AscentIQ...', author: 'Priya Sharma', role: 'CTO, TechNova', initials: 'PS' },
    { text: 'The Builder saved us $8k in dev costs...', author: 'Rahul Mehta', role: 'Founder, Studio 21', initials: 'RM' },
    { text: 'Best part? One bill. One login...', author: 'Anjali Nair', role: 'Ops Lead, Kraftly', initials: 'AN' },
  ];

  return (
    <section className="py-32 md:py-40 bg-[#0a0a0a]">
      <div className="max-w-6xl mx-auto px-6">
        <div className="text-center max-w-2xl mx-auto mb-20">
          <h2 className="text-4xl md:text-5xl font-bold text-white tracking-tight">
            Loved by teams like yours
          </h2>
        </div>

        <div className="grid md:grid-cols-3 gap-8">
          {displayQuotes.map((q, i) => (
            <div key={i} className="flex flex-col">
              <div className="text-4xl text-emerald-400 font-serif leading-none mb-5">
                "
              </div>
              <p className="text-lg text-white/80 leading-relaxed mb-8 flex-1">
                {q.text}
              </p>
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-emerald-400 text-sm font-bold">
                  {/* Automatically generates initials if not provided in CMS */}
                  {q.initials || (q.author ? q.author.split(' ').map(n => n[0]).join('').substring(0, 2).toUpperCase() : '?')}
                </div>
                <div>
                  <div className="text-sm font-semibold text-white">{q.author}</div>
                  <div className="text-xs text-white/50">{q.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
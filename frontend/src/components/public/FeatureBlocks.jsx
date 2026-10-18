export default function FeatureBlocks({ features }) {
  // 1. Safely extract the list from various CMS formats
  let list = [];
  if (Array.isArray(features)) {
    list = features;
  } else if (features && typeof features === 'object') {
    if (Array.isArray(features.blocks)) list = features.blocks;
    else if (Array.isArray(features.items)) list = features.items;
  }

  // 2. Handle empty/missing states correctly
  if (list.length === 0) {
    // If features is explicitly an empty array (Admin deleted all), hide section
    if (Array.isArray(features) || features?.blocks || features?.items) {
      return null; 
    }
    
    // If features is undefined (still loading), show fallback demo data
    list = [
      { label: 'Website Builder', title: 'Build sites in minutes', description: 'Drag, drop, publish. No code needed.', icon: '🌐' },
      { label: 'HRMS', title: 'HRMS', description: 'People, attendance, payroll.', icon: '👥' },
      { label: 'Project Tracker', title: 'Project Tracker', description: 'Boards, sprints, timelines.', icon: '📋' },
    ];
  }

  return (
    <section id="features" className="relative py-24 bg-[#0a0a0a]">
      
      <div className="relative z-10 max-w-7xl mx-auto px-6">
        <div className="text-center mb-20">
          <span className="text-emerald-400 font-bold tracking-widest text-xs uppercase mb-4 block">
            Platform Features
          </span>
          <h2 className="text-4xl md:text-5xl font-black tracking-tight text-white">
            Everything you need, nothing you do not
          </h2>
        </div>

        <div className="space-y-24">
          {list.map((f, i) => {
            const isEven = i % 2 === 0;
            // Use a unique key from CMS if available, otherwise fallback to index
            const uniqueKey = f.id || f.label || f.title || i;
            
            return (
              <div key={uniqueKey} className={`flex flex-col md:flex-row items-center gap-12 ${isEven ? '' : 'md:flex-row-reverse'}`}>
                
                {/* Text Content */}
                <div className="flex-1 text-center md:text-left">
                  <span className="inline-block px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-xs font-bold uppercase tracking-widest mb-6 border border-emerald-500/20">
                    {f.label || `Feature ${i + 1}`}
                  </span>
                  <h3 className="text-3xl font-bold text-white mb-4">
                    {f.title || f.name || 'Feature'}
                  </h3>
                  <p className="text-lg text-white/60 leading-relaxed">
                    {f.description || f.tagline || ''}
                  </p>
                </div>

                {/* Image/Icon Card */}
                <div className="flex-1 w-full">
                  <div className="aspect-video md:aspect-square rounded-3xl bg-[#111] border border-white/10 flex items-center justify-center p-8 overflow-hidden relative">
                    {f.image ? (
                      <img 
                        src={f.image} 
                        alt={f.title || f.name || 'Feature image'} 
                        className="w-full h-full object-contain" 
                      />
                    ) : (
                      <div className="text-7xl opacity-40">{f.icon || '✨'}</div>
                    )}
                  </div>
                </div>

              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}
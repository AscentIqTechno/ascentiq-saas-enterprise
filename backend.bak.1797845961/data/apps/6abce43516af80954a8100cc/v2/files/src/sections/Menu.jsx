export default function Menu({ data = {} }) {
  const categories = data.categories || [];
  return (
    <section className="section section-alt">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontSize: 40, marginBottom: 12 }}>{data.title || 'Our Menu'}</h2>
        </div>
        {categories.map((cat, i) => (
          <div key={i} style={{ marginBottom: 56 }}>
            <h3 style={{ fontSize: 24, marginBottom: 24, color: 'var(--color-primary)' }}>
              {cat.name}
            </h3>
            <div style={{ display: 'grid', gap: 20, maxWidth: 800 }}>
              {(cat.items || []).map((item, j) => (
                <div key={j} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline', gap: 16, borderBottom: '1px dashed var(--color-border)', paddingBottom: 16 }}>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 17, fontWeight: 600, marginBottom: 4 }}>{item.name}</div>
                    <div style={{ fontSize: 14, color: 'var(--color-text-muted)' }}>{item.description}</div>
                  </div>
                  <div style={{ fontSize: 17, fontWeight: 700, color: 'var(--color-primary)', whiteSpace: 'nowrap' }}>
                    {item.price}
                  </div>
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

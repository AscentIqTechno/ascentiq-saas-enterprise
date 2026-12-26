export default function Services({ data }) {
  const items = data.items || [];
  return (
    <section style={{ padding: '80px 0', background: 'color-mix(in srgb, var(--color-primary) 4%, var(--color-background))' }}>
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 36 }}>{data.title || 'What We Do'}</h2>
          {data.subtitle && <p style={{ fontSize: 17, color: 'var(--color-text-muted)', marginTop: 12 }}>{data.subtitle}</p>}
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: 24 }}>
          {items.map((item, i) => (
            <div key={i} style={{
              background: 'var(--color-background)',
              padding: 32,
              borderRadius: 'var(--radius)',
              border: '1px solid var(--color-border)',
            }}>
              <div style={{ fontSize: 32, marginBottom: 16 }}>{item.icon || '✨'}</div>
              <h3 style={{ fontSize: 20, marginBottom: 12 }}>{item.title}</h3>
              <p style={{ color: 'var(--color-text-muted)', fontSize: 15 }}>{item.description}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

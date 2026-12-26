export default function Hours({ data = {} }) {
  const items = data.items || [];
  return (
    <section className="section">
      <div className="container" style={{ maxWidth: 640, textAlign: 'center' }}>
        <h2 style={{ fontSize: 40, marginBottom: 32 }}>{data.title || 'Hours'}</h2>
        <div style={{ background: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', padding: 32 }}>
          {items.map((item, i) => (
            <div key={i} style={{ display: 'flex', justifyContent: 'space-between', padding: '12px 0', borderBottom: i < items.length - 1 ? '1px solid var(--color-border)' : 'none' }}>
              <span style={{ fontWeight: 600, color: 'var(--color-text)' }}>{item.day}</span>
              <span style={{ color: 'var(--color-text-muted)' }}>{item.hours}</span>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export default function Gallery({ data = {} }) {
  const items = data.items || [];
  return (
    <section className="section">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 40 }}>{data.title || 'Gallery'}</h2>
        </div>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(240px, 1fr))', gap: 16 }}>
          {items.map((item, i) => (
            <div key={i} style={{ aspectRatio: '1/1', borderRadius: 'var(--radius)', overflow: 'hidden', background: 'var(--color-background-alt)' }}>
              {item.image ? (
                <img src={item.image} alt={item.caption || ''} style={{ width: '100%', height: '100%', objectFit: 'cover' }} />
              ) : (
                <div style={{ width: '100%', height: '100%', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-text-muted)', fontSize: 14 }}>
                  {item.caption || 'Image'}
                </div>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

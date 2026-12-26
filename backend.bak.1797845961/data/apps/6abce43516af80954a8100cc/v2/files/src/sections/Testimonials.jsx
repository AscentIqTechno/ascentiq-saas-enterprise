export default function Testimonials({ data = {} }) {
  const items = data.items || [];
  return (
    <section className="section section-alt">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontSize: 40 }}>{data.title || 'What Our Guests Say'}</h2>
        </div>
        <div className="grid grid-2">
          {items.map((item, i) => (
            <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              <div style={{ fontSize: 40, color: 'var(--color-primary)', lineHeight: 1, marginBottom: 16 }}>"</div>
              <p style={{ fontSize: 17, color: 'var(--color-text)', marginBottom: 24, flex: 1, lineHeight: 1.6 }}>
                {item.text}
              </p>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <div style={{ width: 44, height: 44, borderRadius: '50%', background: 'var(--color-primary)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14 }}>
                  {item.initials || item.author?.slice(0, 2).toUpperCase()}
                </div>
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{item.author}</div>
                  <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{item.role}</div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

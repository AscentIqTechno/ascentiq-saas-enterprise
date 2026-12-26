export default function Team({ data = {} }) {
  const members = data.members || [];
  return (
    <section className="section">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          {data.tagline && <p style={{ textTransform: 'uppercase', letterSpacing: 2, fontSize: 13, fontWeight: 600, color: 'var(--color-primary)', marginBottom: 12 }}>{data.tagline}</p>}
          <h2 style={{ fontSize: 40 }}>{data.title || 'Our Team'}</h2>
        </div>
        <div className="grid grid-3">
          {members.map((m, i) => (
            <div key={i} style={{ textAlign: 'center' }}>
              <div style={{ width: 96, height: 96, borderRadius: '50%', background: 'var(--color-primary)', margin: '0 auto 20px', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 32, fontWeight: 700 }}>
                {m.initials || m.name?.slice(0, 1)}
              </div>
              <h3 style={{ fontSize: 20, marginBottom: 6 }}>{m.name}</h3>
              <p style={{ fontSize: 14, color: 'var(--color-primary)', marginBottom: 12, fontWeight: 600 }}>{m.role}</p>
              {m.bio && <p style={{ fontSize: 14, color: 'var(--color-text-muted)', lineHeight: 1.6 }}>{m.bio}</p>}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

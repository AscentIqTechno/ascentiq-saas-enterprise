export default function About({ data }) {
  return (
    <section style={{ padding: '80px 0' }}>
      <div className="container" style={{ maxWidth: 800 }}>
        {data.tagline && (
          <p style={{
            textTransform: 'uppercase',
            letterSpacing: 2,
            fontSize: 13,
            fontWeight: 600,
            color: 'var(--color-primary)',
            marginBottom: 12,
          }}>{data.tagline}</p>
        )}
        <h2 style={{ fontSize: 36, marginBottom: 24 }}>{data.title}</h2>
        {(data.paragraphs || []).map((p, i) => (
          <p key={i} style={{ fontSize: 17, color: 'var(--color-text-muted)', marginBottom: 16 }}>{p}</p>
        ))}
        {data.highlights?.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 24 }}>
            {data.highlights.map((h, i) => (
              <span key={i} style={{
                background: 'var(--color-background)',
                border: '1px solid var(--color-border)',
                padding: '8px 16px',
                borderRadius: 20,
                fontSize: 14,
                fontWeight: 500,
              }}>{h}</span>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}

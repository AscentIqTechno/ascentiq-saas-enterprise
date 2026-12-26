export default function Hero({ data }) {
  return (
    <section style={{
      padding: '120px 0 80px',
      background: 'color-mix(in srgb, var(--color-primary) 8%, var(--color-background))',
    }}>
      <div className="container" style={{ textAlign: 'center', maxWidth: 720 }}>
        <h1 style={{ fontSize: 48, marginBottom: 16 }}>{data.title}</h1>
        <p style={{ fontSize: 20, color: 'var(--color-text-muted)', marginBottom: 32 }}>
          {data.subtitle}
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'center', flexWrap: 'wrap' }}>
          {data.ctaLabel && <a href={data.ctaHref || '#'} className="btn">{data.ctaLabel}</a>}
          {data.secondaryCtaLabel && (
            <a href={data.secondaryCtaHref || '#'} className="btn" style={{
              background: 'transparent',
              color: 'var(--color-primary)',
              border: '2px solid var(--color-primary)',
            }}>
              {data.secondaryCtaLabel}
            </a>
          )}
        </div>
      </div>
    </section>
  );
}

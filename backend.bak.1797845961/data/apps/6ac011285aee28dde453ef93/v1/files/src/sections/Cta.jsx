export default function CTA({ data }) {
  return (
    <section style={{ padding: '80px 0', background: 'var(--color-primary)', color: '#fff' }}>
      <div className="container" style={{ textAlign: 'center', maxWidth: 640 }}>
        <h2 style={{ fontSize: 36, marginBottom: 16, color: '#fff' }}>{data.title || 'Ready?'}</h2>
        {data.subtitle && <p style={{ fontSize: 18, opacity: 0.9, marginBottom: 32 }}>{data.subtitle}</p>}
        {data.ctaLabel && (
          <a href={data.ctaHref || '#'} style={{
            display: 'inline-block',
            background: '#fff',
            color: 'var(--color-primary)',
            padding: '14px 32px',
            borderRadius: 'var(--radius)',
            fontWeight: 700,
            textDecoration: 'none',
            fontSize: 16,
          }}>{data.ctaLabel}</a>
        )}
      </div>
    </section>
  );
}

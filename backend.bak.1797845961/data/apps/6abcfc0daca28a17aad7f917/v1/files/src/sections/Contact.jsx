export default function Contact({ data }) {
  const inputStyle = {
    padding: 14,
    border: '1px solid var(--color-border)',
    borderRadius: 'var(--radius)',
    fontSize: 15,
    fontFamily: 'inherit',
    background: 'var(--color-background)',
    color: 'var(--color-text)',
  };

  return (
    <section style={{ padding: '80px 0' }}>
      <div className="container" style={{ maxWidth: 640 }}>
        <h2 style={{ fontSize: 36, marginBottom: 12, textAlign: 'center' }}>
          {data.title || 'Get in Touch'}
        </h2>
        {data.ctaText && <p style={{ textAlign: 'center', color: 'var(--color-text-muted)', marginBottom: 32 }}>{data.ctaText}</p>}
        <form style={{ display: 'grid', gap: 16 }}>
          <input placeholder="Your name" style={inputStyle} />
          <input placeholder="Your email" type="email" style={inputStyle} />
          <textarea placeholder="Message" rows={5} style={inputStyle} />
          <button type="button" className="btn">Send Message</button>
        </form>
        {data.details && (
          <div style={{ marginTop: 32, textAlign: 'center', color: 'var(--color-text-muted)', fontSize: 14 }}>
            {data.details.email && <p>📧 {data.details.email}</p>}
            {data.details.phone && <p>📞 {data.details.phone}</p>}
            {data.details.address && <p>📍 {data.details.address}</p>}
          </div>
        )}
      </div>
    </section>
  );
}

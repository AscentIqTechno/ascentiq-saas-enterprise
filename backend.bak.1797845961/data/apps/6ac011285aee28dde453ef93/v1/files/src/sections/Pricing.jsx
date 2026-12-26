export default function Pricing({ data = {} }) {
  const plans = data.plans || [];
  return (
    <section className="section">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          {data.tagline && <p style={{ textTransform: 'uppercase', letterSpacing: 2, fontSize: 13, fontWeight: 600, color: 'var(--color-primary)', marginBottom: 12 }}>{data.tagline}</p>}
          <h2 style={{ fontSize: 40, marginBottom: 12 }}>{data.title || 'Pricing'}</h2>
          {data.subtitle && <p style={{ fontSize: 18, color: 'var(--color-text-muted)' }}>{data.subtitle}</p>}
        </div>
        <div className="grid grid-3">
          {plans.map((plan, i) => (
            <div key={i} className="card" style={{ display: 'flex', flexDirection: 'column', ...(plan.popular ? { borderColor: 'var(--color-primary)', borderWidth: 2 } : {}) }}>
              <h3 style={{ fontSize: 20, marginBottom: 12 }}>{plan.name}</h3>
              <div style={{ fontSize: 40, fontWeight: 800, color: 'var(--color-primary)', marginBottom: 4 }}>
                {plan.price}
                {plan.period && <span style={{ fontSize: 16, color: 'var(--color-text-muted)', fontWeight: 500 }}>{plan.period}</span>}
              </div>
              {plan.description && <p style={{ fontSize: 14, color: 'var(--color-text-muted)', marginBottom: 24 }}>{plan.description}</p>}
              <ul style={{ listStyle: 'none', padding: 0, margin: '0 0 24px', flex: 1 }}>
                {(plan.features || []).map((f, j) => (
                  <li key={j} style={{ display: 'flex', gap: 10, padding: '8px 0', fontSize: 15, color: 'var(--color-text)' }}>
                    <span style={{ color: 'var(--color-primary)' }}>✓</span>{f}
                  </li>
                ))}
              </ul>
              <button className="btn" style={{ width: '100%' }}>Choose {plan.name}</button>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

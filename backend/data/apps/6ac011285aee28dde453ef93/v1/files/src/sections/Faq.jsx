import { useState } from 'react';

export default function FAQ({ data = {} }) {
  const items = data.items || [];
  const [open, setOpen] = useState(null);
  return (
    <section className="section section-alt">
      <div className="container" style={{ maxWidth: 800 }}>
        <div style={{ textAlign: 'center', marginBottom: 48 }}>
          <h2 style={{ fontSize: 40 }}>{data.title || 'FAQ'}</h2>
        </div>
        {items.map((item, i) => (
          <div key={i} style={{ background: 'var(--color-background)', border: '1px solid var(--color-border)', borderRadius: 'var(--radius)', marginBottom: 12, overflow: 'hidden' }}>
            <button
              onClick={() => setOpen(open === i ? null : i)}
              style={{ width: '100%', padding: '20px 24px', textAlign: 'left', background: 'none', border: 'none', cursor: 'pointer', fontSize: 16, fontWeight: 600, color: 'var(--color-text)', display: 'flex', justifyContent: 'space-between' }}
            >
              {item.q}
              <span style={{ color: 'var(--color-primary)', fontSize: 20 }}>{open === i ? '−' : '+'}</span>
            </button>
            {open === i && (
              <div style={{ padding: '0 24px 20px', color: 'var(--color-text-muted)', fontSize: 15, lineHeight: 1.7 }}>
                {item.a}
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
}

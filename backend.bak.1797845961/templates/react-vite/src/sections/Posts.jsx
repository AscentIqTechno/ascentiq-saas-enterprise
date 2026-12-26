export default function Posts({ data = {} }) {
  const items = data.items || [];
  return (
    <section className="section section-alt">
      <div className="container">
        <div style={{ textAlign: 'center', marginBottom: 56 }}>
          <h2 style={{ fontSize: 40 }}>{data.title || 'Latest Posts'}</h2>
        </div>
        <div className="grid grid-3">
          {items.map((post, i) => (
            <article key={i} className="card" style={{ display: 'flex', flexDirection: 'column' }}>
              {post.category && <span style={{ fontSize: 12, textTransform: 'uppercase', letterSpacing: 1, color: 'var(--color-primary)', fontWeight: 600, marginBottom: 12 }}>{post.category}</span>}
              <h3 style={{ fontSize: 20, marginBottom: 12 }}>{post.title}</h3>
              {post.excerpt && <p style={{ fontSize: 15, color: 'var(--color-text-muted)', marginBottom: 16, flex: 1 }}>{post.excerpt}</p>}
              {post.date && <div style={{ fontSize: 13, color: 'var(--color-text-muted)' }}>{post.date}</div>}
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}

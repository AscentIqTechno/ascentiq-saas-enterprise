import { logger } from '../../config/logger.js';

function esc(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

// ─── Navbar ────────────────────────────────────────────────
function renderNavbar(brand = {}, sections = []) {
  const brandName = brand?.name || 'Brand';
  const initials = brandName
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const linkMap = {
    hero: null,
    about: { label: 'About', href: '#about' },
    services: { label: 'Services', href: '#services' },
    features: { label: 'Features', href: '#features' },
    menu: { label: 'Menu', href: '#menu' },
    hours: { label: 'Hours', href: '#hours' },
    team: { label: 'Team', href: '#team' },
    pricing: { label: 'Pricing', href: '#pricing' },
    faq: { label: 'FAQ', href: '#faq' },
    gallery: { label: 'Gallery', href: '#gallery' },
    posts: { label: 'Blog', href: '#posts' },
    testimonials: { label: 'Reviews', href: '#testimonials' },
    contact: { label: 'Contact', href: '#contact' },
    cta: null,
  };

  const links = sections
    .map((s) => linkMap[s.key])
    .filter(Boolean)
    .slice(0, 5);

  const ctaSection = sections.find((s) => s.key === 'contact');

  return `
    <header class="navbar">
      <nav class="navbar-inner container">
        <a href="#" class="navbar-logo">
          <span class="navbar-logo-mark">${initials}</span>
          <span class="navbar-logo-text">${esc(brandName)}</span>
        </a>

        <div class="navbar-links">
          ${links.map((l) => `<a href="${l.href}" class="navbar-link">${esc(l.label)}</a>`).join('')}
        </div>

        <div class="navbar-right">
          ${ctaSection ? '<a href="#contact" class="navbar-cta">Get in Touch</a>' : '<a href="#contact" class="navbar-cta">Contact</a>'}
          <button class="navbar-toggle" onclick="document.getElementById('mobile-menu').classList.toggle('open')" aria-label="Toggle menu">
            <span></span><span></span><span></span>
          </button>
        </div>
      </nav>

      <div class="mobile-menu" id="mobile-menu">
        ${links.map((l) => `<a href="${l.href}" class="mobile-link" onclick="document.getElementById('mobile-menu').classList.remove('open')">${esc(l.label)}</a>`).join('')}
        <a href="#contact" class="mobile-link mobile-link-cta" onclick="document.getElementById('mobile-menu').classList.remove('open')">Get in Touch</a>
      </div>
    </header>
  `;
}

function renderFooter(brand = {}, sections = []) {
  const brandName = brand?.name || 'Brand';
  const tagline = brand?.tagline || 'Made with AscentIQ';
  const year = new Date().getFullYear();

  return `
    <footer class="footer">
      <div class="container footer-inner">
        <div class="footer-brand">
          <div class="footer-logo">${esc(brandName)}</div>
          <p class="footer-tagline">${esc(tagline)}</p>
        </div>
        <div class="footer-links">
          ${sections
            .filter((s) => ['about', 'menu', 'services', 'contact'].includes(s.key))
            .map((s) => `<a href="#${s.key}">${s.key.charAt(0).toUpperCase() + s.key.slice(1)}</a>`)
            .join('')}
        </div>
        <p class="footer-copy">© ${year} ${esc(brandName)}. All rights reserved.</p>
      </div>
    </footer>
  `;
}

// ─── Section renderers ──────────────────────────────────────

function renderHero(data = {}, brand = {}) {
  if (!data?.title) return '';
  return `
    <section class="hero" id="hero">
      <div class="container hero-inner">
        <h1 class="hero-title">${esc(data.title)}</h1>
        <p class="hero-subtitle">${esc(data.subtitle || '')}</p>
        ${data.ctaLabel ? `
          <div class="hero-cta">
            <a href="${esc(data.ctaHref || '#contact')}" class="btn btn-primary">${esc(data.ctaLabel)}</a>
            ${data.secondaryCtaLabel ? `<a href="${esc(data.secondaryCtaHref || '#contact')}" class="btn btn-outline">${esc(data.secondaryCtaLabel)}</a>` : ''}
          </div>
        ` : ''}
      </div>
    </section>
  `;
}

function renderAbout(data = {}) {
  if (!data?.title) return '';
  return `
    <section class="section" id="about">
      <div class="container about-inner">
        ${data.tagline ? `<p class="eyebrow">${esc(data.tagline)}</p>` : ''}
        <h2 class="section-title">${esc(data.title)}</h2>
        ${(data.paragraphs || []).map((p) => `<p class="paragraph">${esc(p)}</p>`).join('')}
        ${data.highlights?.length ? `
          <div class="highlights">
            ${data.highlights.map((h) => `<span class="highlight">${esc(h)}</span>`).join('')}
          </div>
        ` : ''}
      </div>
    </section>
  `;
}

function renderServices(data = {}) {
  const items = data?.items || [];
  if (!items.length) return '';
  return `
    <section class="section section-alt" id="services">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">${esc(data.title || 'What We Do')}</h2>
          ${data.subtitle ? `<p class="section-subtitle">${esc(data.subtitle)}</p>` : ''}
        </div>
        <div class="grid grid-3">
          ${items.map((item) => `
            <div class="card card-hover">
              <div class="card-icon">${item.icon || '✨'}</div>
              <h3 class="card-title">${esc(item.title || '')}</h3>
              <p class="card-desc">${esc(item.description || '')}</p>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderMenu(data = {}) {
  const cats = data?.categories || [];
  if (!cats.length) return '';
  return `
    <section class="section section-alt" id="menu">
      <div class="container" style="max-width:800px;">
        <div class="section-head">
          <h2 class="section-title">${esc(data.title || 'Our Menu')}</h2>
        </div>
        ${cats.map((cat) => `
          <div class="menu-cat">
            <h3 class="menu-cat-title">${esc(cat.name)}</h3>
            <div class="menu-list">
              ${(cat.items || []).map((item) => `
                <div class="menu-item">
                  <div class="menu-item-main">
                    <div class="menu-item-name">${esc(item.name)}</div>
                    <div class="menu-item-desc">${esc(item.description)}</div>
                  </div>
                  <div class="menu-item-price">${esc(item.price)}</div>
                </div>
              `).join('')}
            </div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function renderHours(data = {}) {
  const items = data?.items || [];
  if (!items.length) return '';
  return `
    <section class="section" id="hours">
      <div class="container" style="max-width:640px;text-align:center;">
        <h2 class="section-title">${esc(data.title || 'Hours')}</h2>
        <div class="hours-box">
          ${items.map((item, i) => `
            <div class="hours-row" ${i === items.length - 1 ? 'style="border:none;"' : ''}>
              <span class="hours-day">${esc(item.day)}</span>
              <span class="hours-time">${esc(item.hours)}</span>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderTestimonials(data = {}) {
  const items = data?.items || [];
  if (!items.length) return '';
  return `
    <section class="section section-alt" id="testimonials">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">${esc(data.title || 'What People Say')}</h2>
        </div>
        <div class="grid grid-3">
          ${items.map((item) => `
            <div class="card testimonial-card">
              <div class="testimonial-quote">"</div>
              <p class="testimonial-text">${esc(item.text)}</p>
              <div class="testimonial-author">
                <div class="testimonial-avatar">${esc(item.initials || (item.author || '?').slice(0,2).toUpperCase())}</div>
                <div>
                  <div class="testimonial-name">${esc(item.author)}</div>
                  <div class="testimonial-role">${esc(item.role)}</div>
                </div>
              </div>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderTeam(data = {}) {
  const members = data?.members || [];
  if (!members.length) return '';
  return `
    <section class="section" id="team">
      <div class="container">
        <div class="section-head">
          ${data.tagline ? `<p class="eyebrow">${esc(data.tagline)}</p>` : ''}
          <h2 class="section-title">${esc(data.title || 'Our Team')}</h2>
        </div>
        <div class="grid grid-3">
          ${members.map((m) => `
            <div class="team-card">
              <div class="team-avatar">${esc(m.initials || (m.name || '?').slice(0,1))}</div>
              <h3 class="team-name">${esc(m.name)}</h3>
              <p class="team-role">${esc(m.role)}</p>
              ${m.bio ? `<p class="team-bio">${esc(m.bio)}</p>` : ''}
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderPricing(data = {}) {
  const plans = data?.plans || [];
  if (!plans.length) return '';
  return `
    <section class="section" id="pricing">
      <div class="container">
        <div class="section-head">
          ${data.tagline ? `<p class="eyebrow">${esc(data.tagline)}</p>` : ''}
          <h2 class="section-title">${esc(data.title || 'Pricing')}</h2>
          ${data.subtitle ? `<p class="section-subtitle">${esc(data.subtitle)}</p>` : ''}
        </div>
        <div class="grid grid-3">
          ${plans.map((plan) => `
            <div class="card pricing-card ${plan.popular ? 'pricing-card-popular' : ''}">
              ${plan.popular ? '<div class="pricing-badge">Most Popular</div>' : ''}
              <h3 class="pricing-name">${esc(plan.name)}</h3>
              <div class="pricing-price">${esc(plan.price)}${plan.period ? `<span class="pricing-period">${esc(plan.period)}</span>` : ''}</div>
              ${plan.description ? `<p class="pricing-desc">${esc(plan.description)}</p>` : ''}
              <ul class="pricing-features">
                ${(plan.features || []).map((f) => `<li>✓ ${esc(f)}</li>`).join('')}
              </ul>
              <button class="btn btn-primary" style="width:100%;">Choose ${esc(plan.name)}</button>
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderFAQ(data = {}) {
  const items = data?.items || [];
  if (!items.length) return '';
  return `
    <section class="section section-alt" id="faq">
      <div class="container" style="max-width:800px;">
        <div class="section-head">
          <h2 class="section-title">${esc(data.title || 'FAQ')}</h2>
        </div>
        ${items.map((item) => `
          <div class="faq-item">
            <div class="faq-q">${esc(item.q)}</div>
            <div class="faq-a">${esc(item.a)}</div>
          </div>
        `).join('')}
      </div>
    </section>
  `;
}

function renderGallery(data = {}) {
  const items = data?.items || [];
  if (!items.length) return '';
  return `
    <section class="section" id="gallery">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">${esc(data.title || 'Gallery')}</h2>
        </div>
        <div class="gallery-grid">
          ${items.map((item) => `
            <div class="gallery-item">
              ${item.image ? `<img src="${esc(item.image)}" alt="${esc(item.caption || '')}" />` : `<div class="gallery-placeholder">${esc(item.caption || '📷')}</div>`}
            </div>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderPosts(data = {}) {
  const items = data?.items || [];
  if (!items.length) return '';
  return `
    <section class="section section-alt" id="posts">
      <div class="container">
        <div class="section-head">
          <h2 class="section-title">${esc(data.title || 'Latest Posts')}</h2>
        </div>
        <div class="grid grid-3">
          ${items.map((post) => `
            <article class="card post-card">
              ${post.category ? `<span class="post-category">${esc(post.category)}</span>` : ''}
              <h3 class="post-title">${esc(post.title)}</h3>
              ${post.excerpt ? `<p class="post-excerpt">${esc(post.excerpt)}</p>` : ''}
              ${post.date ? `<div class="post-date">${esc(post.date)}</div>` : ''}
            </article>
          `).join('')}
        </div>
      </div>
    </section>
  `;
}

function renderContact(data = {}) {
  if (!data?.title) return '';
  return `
    <section class="section" id="contact">
      <div class="container contact-inner">
        <h2 class="section-title">${esc(data.title)}</h2>
        ${data.ctaText ? `<p class="paragraph">${esc(data.ctaText)}</p>` : ''}
        <form class="contact-form" onsubmit="event.preventDefault();alert('Submitted!')">
          <input type="text" placeholder="Your name" class="form-input" />
          <input type="email" placeholder="Your email" class="form-input" />
          <textarea placeholder="Message" rows="5" class="form-input"></textarea>
          <button type="submit" class="btn btn-primary">Send Message</button>
        </form>
        ${data.details ? `
          <div class="contact-details">
            ${data.details.email ? `<p>📧 ${esc(data.details.email)}</p>` : ''}
            ${data.details.phone ? `<p>📞 ${esc(data.details.phone)}</p>` : ''}
            ${data.details.address ? `<p>📍 ${esc(data.details.address)}</p>` : ''}
          </div>
        ` : ''}
      </div>
    </section>
  `;
}

function renderCTA(data = {}) {
  if (!data?.title) return '';
  return `
    <section class="cta-section">
      <div class="container" style="text-align:center;max-width:640px;">
        <h2 class="cta-title">${esc(data.title)}</h2>
        ${data.subtitle ? `<p class="cta-subtitle">${esc(data.subtitle)}</p>` : ''}
        ${data.ctaLabel ? `<a href="${esc(data.ctaHref || '#contact')}" class="btn btn-white">${esc(data.ctaLabel)}</a>` : ''}
      </div>
    </section>
  `;
}

const SECTION_RENDERERS = {
  hero: renderHero,
  about: renderAbout,
  services: renderServices,
  features: renderServices,
  menu: renderMenu,
  hours: renderHours,
  testimonials: renderTestimonials,
  team: renderTeam,
  pricing: renderPricing,
  faq: renderFAQ,
  gallery: renderGallery,
  posts: renderPosts,
  contact: renderContact,
  cta: renderCTA,
};

export function generateHtmlPreview({ site, theme }) {
  const colors = theme?.colors || {};
  const fonts = theme?.fonts || {};
  const brand = site?.content?.brand || {};
  const sections = site?.content?.sections || [];

  const brandName = brand.name || site?.name || 'My Site';
  const primary = colors.primary || '#4A2C11';

  const rendered = sections
    .map((s) => {
      const renderer = SECTION_RENDERERS[s.key];
      return renderer ? renderer(s.data, brand) : '';
    })
    .join('');

  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8" />
<meta name="viewport" content="width=device-width, initial-scale=1.0" />
<title>${esc(brandName)}</title>
<link rel="preconnect" href="https://fonts.googleapis.com" />
<link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
<link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700;800&family=Poppins:wght@400;500;600;700;800&family=Playfair+Display:wght@400;500;600;700;800&family=Lora:wght@400;500;600;700&display=swap" rel="stylesheet" />
<style>
:root {
  --color-primary: ${primary};
  --color-primary-hover: ${colors.primaryHover || adjustBrightness(primary, -15)};
  --color-secondary: ${colors.secondary || '#2C1D11'};
  --color-background: ${colors.background || '#FFFFFF'};
  --color-background-alt: ${colors.backgroundAlt || mixWhite(primary, 96)};
  --color-text: ${colors.text || '#1A1F2E'};
  --color-text-muted: ${colors.textMuted || '#64748B'};
  --color-border: ${colors.border || '#E5E7EB'};
  --font-heading: ${fonts.heading || 'Poppins, sans-serif'};
  --font-body: ${fonts.body || 'Inter, sans-serif'};
  --radius: ${theme?.radius || '12px'};
  --shadow-sm: 0 1px 3px rgba(0,0,0,0.06), 0 1px 2px rgba(0,0,0,0.04);
  --shadow-md: 0 4px 12px rgba(0,0,0,0.08), 0 2px 4px rgba(0,0,0,0.04);
  --shadow-lg: 0 12px 32px rgba(0,0,0,0.10), 0 4px 8px rgba(0,0,0,0.05);
}
* { box-sizing: border-box; margin: 0; padding: 0; }
html { scroll-behavior: smooth; }
body {
  font-family: var(--font-body);
  color: var(--color-text);
  background: var(--color-background);
  line-height: 1.65;
  font-size: 16px;
  -webkit-font-smoothing: antialiased;
}
h1, h2, h3, h4, h5, h6 {
  font-family: var(--font-heading);
  color: var(--color-text);
  font-weight: 700;
  line-height: 1.15;
  letter-spacing: -0.02em;
}
.container { max-width: 1120px; margin: 0 auto; padding: 0 32px; }
.section { padding: 96px 0; }
.section-alt { background: var(--color-background-alt); }
.section-head { text-align: center; max-width: 720px; margin: 0 auto 56px; }
.eyebrow {
  text-transform: uppercase;
  letter-spacing: 3px;
  font-size: 12px;
  font-weight: 700;
  color: var(--color-primary);
  margin-bottom: 16px;
}
.section-title { font-size: 44px; margin-bottom: 16px; }
.section-subtitle { font-size: 18px; color: var(--color-text-muted); margin-top: 12px; }
.paragraph { font-size: 17px; color: var(--color-text-muted); margin-bottom: 18px; line-height: 1.75; }

/* ═══ NAVBAR ═══ */
.navbar {
  position: sticky;
  top: 0;
  z-index: 50;
  background: ${hexAlpha(colors.background || '#FFFFFF', 0.85)};
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border-bottom: 1px solid var(--color-border);
}
.navbar-inner {
  height: 72px;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 32px;
}
.navbar-logo {
  display: flex;
  align-items: center;
  gap: 12px;
  text-decoration: none;
  flex-shrink: 0;
}
.navbar-logo-mark {
  width: 40px;
  height: 40px;
  border-radius: 10px;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  font-weight: 800;
  font-size: 15px;
  letter-spacing: -0.5px;
  box-shadow: 0 4px 12px ${hexAlpha(primary, 0.3)};
}
.navbar-logo-text {
  font-family: var(--font-heading);
  font-size: 20px;
  font-weight: 700;
  color: var(--color-text);
  letter-spacing: -0.02em;
}
.navbar-links {
  display: flex;
  align-items: center;
  gap: 4px;
  flex: 1;
  justify-content: center;
}
.navbar-link {
  text-decoration: none;
  color: var(--color-text-muted);
  font-size: 15px;
  font-weight: 500;
  padding: 8px 16px;
  border-radius: 10px;
  transition: all 0.2s;
}
.navbar-link:hover {
  color: var(--color-text);
  background: ${hexAlpha(primary, 0.06)};
}
.navbar-cta {
  background: var(--color-primary);
  color: white;
  padding: 11px 24px;
  border-radius: 10px;
  text-decoration: none;
  font-weight: 600;
  font-size: 15px;
  transition: all 0.2s;
  box-shadow: 0 4px 14px ${hexAlpha(primary, 0.28)};
  flex-shrink: 0;
}
.navbar-cta:hover {
  background: var(--color-primary-hover);
  transform: translateY(-1px);
  box-shadow: 0 6px 20px ${hexAlpha(primary, 0.4)};
}

/* ═══ HERO ═══ */
.hero {
  padding: 140px 0 120px;
  background: linear-gradient(180deg, ${mixWhite(primary, 94)} 0%, var(--color-background) 100%);
  position: relative;
  overflow: hidden;
}
.hero::before {
  content: '';
  position: absolute;
  top: -200px;
  right: -200px;
  width: 600px;
  height: 600px;
  background: radial-gradient(circle, ${hexAlpha(primary, 0.12)} 0%, transparent 70%);
  border-radius: 50%;
}
.hero::after {
  content: '';
  position: absolute;
  bottom: -300px;
  left: -200px;
  width: 500px;
  height: 500px;
  background: radial-gradient(circle, ${hexAlpha(primary, 0.08)} 0%, transparent 70%);
  border-radius: 50%;
}
.hero-inner { max-width: 820px; margin: 0 auto; text-align: center; position: relative; z-index: 1; }
.hero-title {
  font-size: 68px;
  font-weight: 800;
  margin-bottom: 24px;
  letter-spacing: -0.03em;
  line-height: 1.08;
}
.hero-subtitle {
  font-size: 20px;
  color: var(--color-text-muted);
  margin-bottom: 40px;
  line-height: 1.6;
  max-width: 640px;
  margin-left: auto;
  margin-right: auto;
}
.hero-cta { display: flex; gap: 14px; justify-content: center; flex-wrap: wrap; }

/* ═══ BUTTONS ═══ */
.btn {
  display: inline-block;
  padding: 16px 32px;
  border-radius: var(--radius);
  font-weight: 600;
  text-decoration: none;
  transition: all 0.2s;
  border: none;
  cursor: pointer;
  font-size: 15px;
  font-family: var(--font-body);
}
.btn-primary {
  background: var(--color-primary);
  color: white;
  box-shadow: 0 8px 20px ${hexAlpha(primary, 0.3)};
}
.btn-primary:hover {
  background: var(--color-primary-hover);
  transform: translateY(-2px);
  box-shadow: 0 12px 28px ${hexAlpha(primary, 0.4)};
}
.btn-outline { background: transparent; color: var(--color-primary); border: 2px solid var(--color-primary); }
.btn-outline:hover { background: ${hexAlpha(primary, 0.08)}; }
.btn-white { background: white; color: var(--color-primary); }
.btn-white:hover { transform: translateY(-2px); box-shadow: var(--shadow-lg); }

/* ═══ CARDS ═══ */
.grid { display: grid; gap: 28px; }
.grid-2 { grid-template-columns: repeat(auto-fit, minmax(340px, 1fr)); }
.grid-3 { grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); }
.card {
  background: var(--color-background);
  padding: 36px 32px;
  border-radius: var(--radius);
  border: 1px solid var(--color-border);
  box-shadow: var(--shadow-sm);
  transition: all 0.25s ease;
}
.card-hover:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-lg);
  border-color: ${hexAlpha(primary, 0.3)};
}
.card-icon { font-size: 40px; margin-bottom: 20px; line-height: 1; }
.card-title { font-size: 20px; margin-bottom: 10px; }
.card-desc { font-size: 15px; color: var(--color-text-muted); line-height: 1.65; }

/* ═══ ABOUT ═══ */
.about-inner { max-width: 760px; }
.about-inner .section-title { font-size: 40px; margin-bottom: 24px; }
.highlights { display: flex; flex-wrap: wrap; gap: 10px; margin-top: 28px; }
.highlight {
  background: var(--color-background);
  border: 1px solid var(--color-border);
  padding: 10px 18px;
  border-radius: 999px;
  font-size: 14px;
  font-weight: 500;
}

/* ═══ MENU ═══ */
.menu-cat { margin-bottom: 56px; }
.menu-cat-title {
  font-size: 26px;
  color: var(--color-primary);
  margin-bottom: 24px;
  padding-bottom: 12px;
  border-bottom: 2px solid ${hexAlpha(primary, 0.15)};
}
.menu-list { display: flex; flex-direction: column; gap: 20px; }
.menu-item {
  display: flex;
  justify-content: space-between;
  align-items: baseline;
  gap: 24px;
  padding-bottom: 16px;
  border-bottom: 1px dashed var(--color-border);
}
.menu-item-main { flex: 1; }
.menu-item-name { font-size: 17px; font-weight: 600; margin-bottom: 4px; }
.menu-item-desc { font-size: 14px; color: var(--color-text-muted); line-height: 1.55; }
.menu-item-price { font-size: 18px; font-weight: 700; color: var(--color-primary); white-space: nowrap; }

/* ═══ HOURS ═══ */
.hours-box {
  background: var(--color-background);
  border: 1px solid var(--color-border);
  border-radius: var(--radius);
  padding: 36px 40px;
  box-shadow: var(--shadow-sm);
  margin-top: 32px;
  text-align: left;
}
.hours-row { display: flex; justify-content: space-between; align-items: center; padding: 16px 0; border-bottom: 1px solid var(--color-border); }
.hours-day { font-weight: 600; font-size: 16px; }
.hours-time { color: var(--color-text-muted); font-size: 16px; }

/* ═══ TESTIMONIALS ═══ */
.testimonial-card { display: flex; flex-direction: column; }
.testimonial-quote { font-size: 60px; color: var(--color-primary); line-height: 0.7; margin-bottom: 16px; font-family: Georgia, serif; }
.testimonial-text { font-size: 16px; color: var(--color-text); line-height: 1.7; flex: 1; margin-bottom: 28px; }
.testimonial-author { display: flex; align-items: center; gap: 14px; }
.testimonial-avatar {
  width: 48px; height: 48px; border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: white; display: flex; align-items: center; justify-content: center;
  font-weight: 700; font-size: 14px; flex-shrink: 0;
}
.testimonial-name { font-size: 15px; font-weight: 600; }
.testimonial-role { font-size: 13px; color: var(--color-text-muted); margin-top: 2px; }

/* ═══ TEAM ═══ */
.team-card { text-align: center; }
.team-avatar {
  width: 100px; height: 100px; border-radius: 50%;
  background: linear-gradient(135deg, var(--color-primary), var(--color-primary-hover));
  color: white; margin: 0 auto 20px; display: flex; align-items: center; justify-content: center;
  font-size: 36px; font-weight: 700;
}
.team-name { font-size: 20px; margin-bottom: 4px; }
.team-role { font-size: 14px; color: var(--color-primary); font-weight: 600; margin-bottom: 12px; }
.team-bio { font-size: 14px; color: var(--color-text-muted); line-height: 1.6; }

/* ═══ PRICING ═══ */
.pricing-card { display: flex; flex-direction: column; position: relative; }
.pricing-card-popular { border-color: var(--color-primary); border-width: 2px; box-shadow: 0 12px 40px ${hexAlpha(primary, 0.15)}; transform: scale(1.02); }
.pricing-badge {
  position: absolute; top: -12px; left: 50%; transform: translateX(-50%);
  background: var(--color-primary); color: white;
  font-size: 11px; font-weight: 700; text-transform: uppercase; letter-spacing: 1px;
  padding: 6px 16px; border-radius: 999px; white-space: nowrap;
}
.pricing-name { font-size: 18px; margin-bottom: 12px; }
.pricing-price { font-size: 44px; font-weight: 800; color: var(--color-primary); margin-bottom: 6px; line-height: 1; }
.pricing-period { font-size: 16px; color: var(--color-text-muted); font-weight: 500; }
.pricing-desc { font-size: 14px; color: var(--color-text-muted); margin-bottom: 24px; }
.pricing-features { list-style: none; padding: 0; margin: 0 0 28px; flex: 1; }
.pricing-features li { padding: 8px 0; font-size: 15px; color: var(--color-text); }

/* ═══ FAQ ═══ */
.faq-item { background: var(--color-background); border: 1px solid var(--color-border); border-radius: var(--radius); padding: 24px 28px; margin-bottom: 12px; }
.faq-q { font-size: 17px; font-weight: 600; margin-bottom: 12px; color: var(--color-text); }
.faq-a { font-size: 15px; color: var(--color-text-muted); line-height: 1.7; }

/* ═══ GALLERY ═══ */
.gallery-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 20px; }
.gallery-item { aspect-ratio: 1/1; border-radius: var(--radius); overflow: hidden; background: var(--color-background-alt); box-shadow: var(--shadow-sm); }
.gallery-item img { width: 100%; height: 100%; object-fit: cover; }
.gallery-placeholder { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; color: var(--color-text-muted); font-size: 15px; }

/* ═══ POSTS ═══ */
.post-card { display: flex; flex-direction: column; }
.post-category { font-size: 12px; text-transform: uppercase; letter-spacing: 1.5px; color: var(--color-primary); font-weight: 700; margin-bottom: 12px; }
.post-title { font-size: 20px; margin-bottom: 12px; }
.post-excerpt { font-size: 15px; color: var(--color-text-muted); line-height: 1.7; flex: 1; margin-bottom: 16px; }
.post-date { font-size: 13px; color: var(--color-text-muted); }

/* ═══ CONTACT ═══ */
.contact-inner { max-width: 640px; margin: 0 auto; text-align: center; }
.contact-form { display: grid; gap: 16px; margin-top: 36px; }
.form-input {
  padding: 16px 18px; border: 1px solid var(--color-border); border-radius: var(--radius);
  font-size: 15px; font-family: inherit; background: var(--color-background); color: var(--color-text);
  transition: all 0.2s;
}
.form-input:focus { outline: none; border-color: var(--color-primary); box-shadow: 0 0 0 4px ${hexAlpha(primary, 0.15)}; }
.contact-details { margin-top: 40px; color: var(--color-text-muted); font-size: 15px; display: flex; flex-direction: column; gap: 10px; }

/* ═══ CTA ═══ */
.cta-section { background: var(--color-primary); padding: 96px 0; color: white; }
.cta-title { color: white; font-size: 44px; margin-bottom: 16px; }
.cta-subtitle { color: rgba(255,255,255,0.9); font-size: 18px; margin-bottom: 36px; }

/* ═══ FOOTER ═══ */
.footer { background: ${colors.text || '#1A1F2E'}; color: rgba(255,255,255,0.75); padding: 64px 0 32px; }
.footer-inner { display: flex; flex-direction: column; gap: 32px; align-items: center; text-align: center; }
.footer-brand { display: flex; flex-direction: column; gap: 8px; }
.footer-logo { font-family: var(--font-heading); font-size: 24px; font-weight: 700; color: white; }
.footer-tagline { font-size: 14px; opacity: 0.7; }
.footer-links { display: flex; gap: 24px; flex-wrap: wrap; justify-content: center; }
.footer-links a { color: rgba(255,255,255,0.75); text-decoration: none; font-size: 14px; transition: color 0.2s; }
.footer-links a:hover { color: white; }
.footer-copy { font-size: 13px; opacity: 0.5; }

/* ═══ RESPONSIVE ═══ */
@media (max-width: 900px) {
  .navbar-links { display: none; }
}
@media (max-width: 768px) {
  .hero-title { font-size: 44px; }
  .section-title { font-size: 32px; }
  .section { padding: 64px 0; }
  .cta-title { font-size: 32px; }
  .container { padding: 0 24px; }
  .pricing-card-popular { transform: none; }
}

/* ── Mobile menu ─────────────────── */
.navbar-right {
  display: flex;
  align-items: center;
  gap: 12px;
}
.navbar-toggle {
  display: none;
  flex-direction: column;
  justify-content: space-between;
  width: 26px;
  height: 20px;
  background: none;
  border: none;
  cursor: pointer;
  padding: 0;
}
.navbar-toggle span {
  display: block;
  height: 2px;
  background: var(--color-text);
  border-radius: 2px;
}
.mobile-menu {
  display: none;
  flex-direction: column;
  background: var(--color-background);
  border-top: 1px solid var(--color-border);
  padding: 8px 24px 20px;
}
.mobile-menu.open { display: flex; }
.mobile-link {
  padding: 14px 0;
  color: var(--color-text);
  text-decoration: none;
  font-weight: 500;
  font-size: 16px;
  border-bottom: 1px solid var(--color-border);
}
.mobile-link-cta {
  margin-top: 16px;
  background: var(--color-primary);
  color: white;
  text-align: center;
  padding: 14px;
  border-radius: var(--radius);
  font-weight: 600;
  border: none;
}

@media (max-width: 900px) {
  .navbar-links { display: none; }
  .navbar-cta { display: none; }
  .navbar-toggle { display: flex; }
}
@media (min-width: 901px) {
  .mobile-menu { display: none !important; }
}

</style>
</head>
<body>
${renderNavbar(brand, sections)}
<main>
${rendered || '<section class="section"><div class="container"><h1>Empty site</h1></div></section>'}
</main>
${renderFooter(brand, sections)}
</body>
</html>`;
}

// ─── Color helpers ─────────────────────────────────────

function adjustBrightness(hex, amount) {
  const h = String(hex).replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  let r = (num >> 16) + amount;
  let g = ((num >> 8) & 0xff) + amount;
  let b = (num & 0xff) + amount;
  r = Math.max(0, Math.min(255, r));
  g = Math.max(0, Math.min(255, g));
  b = Math.max(0, Math.min(255, b));
  return '#' + ((r << 16) | (g << 8) | b).toString(16).padStart(6, '0');
}

function hexAlpha(hex, alpha) {
  const h = String(hex).replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}

function mixWhite(hex, percent) {
  const h = String(hex).replace('#', '');
  const full = h.length === 3 ? h.split('').map((c) => c + c).join('') : h;
  const num = parseInt(full, 16);
  const r = (num >> 16) & 0xff;
  const g = (num >> 8) & 0xff;
  const b = num & 0xff;
  const f = percent / 100;
  const rr = Math.round(r * (1 - f) + 255 * f);
  const gg = Math.round(g * (1 - f) + 255 * f);
  const bb = Math.round(b * (1 - f) + 255 * f);
  return `#${((rr << 16) | (gg << 8) | bb).toString(16).padStart(6, '0')}`;
}

import { logger } from '../../config/logger.js';

const DEFAULTS = {
  colors: {
    primary: '#22C79A',
    secondary: '#1A1F2E',
    background: '#FFFFFF',
    text: '#1A1F2E',
    textMuted: '#6B7280',
    border: '#E5E7EB',
  },
  fonts: {
    heading: 'Poppins, sans-serif',
    body: 'Inter, sans-serif',
  },
  radius: '10px',
  spacing: 'normal',
  mode: 'light',
};

const SPACING_MAP = { compact: '6px', normal: '8px', relaxed: '12px' };

/**
 * Convert any input (Mongoose doc, subdoc, plain object) to a plain object.
 * Strips internal Mongoose keys that cause infinite recursion.
 */
function toPlain(value) {
  if (!value || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map(toPlain);

  // Mongoose subdocument / doc
  if (typeof value.toObject === 'function') {
    return toPlain(value.toObject({ getters: false, virtuals: false, minimize: false }));
  }

  const out = {};
  for (const key of Object.keys(value)) {
    // Skip Mongoose internals
    if (key.startsWith('$') || key === '__v' || key === '_doc' || key === '_id' && value._id === undefined) continue;
    if (key === '_id' || key === '$isNew' || key === '$__' || key === 'isNew') continue;
    if (key === 'parent' || key === 'ownerDocument' || key === '$parent' || key === '$__parent') continue;

    const val = value[key];
    if (val === undefined || val === null) continue;
    if (typeof val === 'function') continue;

    out[key] = toPlain(val);
  }
  return out;
}

/**
 * Safe deep merge with cycle guard.
 */
function deepMerge(...sources) {
  const seen = new WeakSet();

  function merge(target, source) {
    if (!source || typeof source !== 'object') return target;
    if (seen.has(source)) return target;
    seen.add(source);

    for (const key of Object.keys(source)) {
      const value = source[key];
      if (value === undefined || value === null) continue;

      if (value && typeof value === 'object' && !Array.isArray(value)) {
        if (!target[key] || typeof target[key] !== 'object' || Array.isArray(target[key])) {
          target[key] = {};
        }
        merge(target[key], value);
      } else {
        target[key] = value;
      }
    }
    return target;
  }

  const out = {};
  for (const src of sources) {
    if (!src || typeof src !== 'object') continue;
    merge(out, toPlain(src));
  }
  return out;
}

/**
 * Resolve theme from all layers.
 */
export function resolveTheme({ designTheme, tenantBranding, siteTheme } = {}) {
  const tenantLayer = {};
  if (tenantBranding) {
    const tb = toPlain(tenantBranding);
    if (tb.primaryColor) {
      tenantLayer.colors = { primary: tb.primaryColor };
    }
    if (tb.font) {
      tenantLayer.fonts = { heading: tb.font, body: tb.font };
    }
  }

  const resolved = deepMerge(
    DEFAULTS,
    toPlain(designTheme),
    tenantLayer,
    toPlain(siteTheme)
  );

  logger.debug('Theme resolved:', resolved.colors?.primary);
  return resolved;
}

export function themeToCssVars(theme) {
  const t = toPlain(theme) || {};
  const c = t.colors || {};
  const f = t.fonts || {};
  const spacing = SPACING_MAP[t.spacing] || SPACING_MAP.normal;

  return `:root {
  --color-primary: ${c.primary || '#22C79A'};
  --color-primary-hover: ${adjustBrightness(c.primary || '#22C79A', -10)};
  --color-secondary: ${c.secondary || '#1A1F2E'};
  --color-background: ${c.background || '#FFFFFF'};
  --color-text: ${c.text || '#1A1F2E'};
  --color-text-muted: ${c.textMuted || '#6B7280'};
  --color-border: ${c.border || '#E5E7EB'};
  --font-heading: ${f.heading || 'Poppins, sans-serif'};
  --font-body: ${f.body || 'Inter, sans-serif'};
  --radius: ${t.radius || '10px'};
  --spacing-unit: ${spacing};
}
`;
}

function adjustBrightness(hex, amount) {
  const h = String(hex).replace('#', '');
  if (h.length !== 6 && h.length !== 3) return hex;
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

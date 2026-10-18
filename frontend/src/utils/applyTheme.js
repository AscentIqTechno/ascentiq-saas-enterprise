/**
 * Apply theme colors/fonts as CSS variables on :root
 */
export function applyTheme(theme = {}) {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const colors = theme.colors || {};
  const fonts = theme.fonts || {};

  // Colors → CSS variables
  if (colors.primary)        root.style.setProperty('--color-primary', colors.primary);
  if (colors.primaryHover)   root.style.setProperty('--color-primary-hover', colors.primaryHover);
  if (colors.secondary)      root.style.setProperty('--color-secondary', colors.secondary);
  if (colors.background)     root.style.setProperty('--color-background', colors.background);
  if (colors.backgroundAlt)  root.style.setProperty('--color-background-alt', colors.backgroundAlt);
  if (colors.text)           root.style.setProperty('--color-text', colors.text);
  if (colors.textMuted)      root.style.setProperty('--color-text-muted', colors.textMuted);
  if (colors.border)         root.style.setProperty('--color-border', colors.border);
  if (colors.accent)         root.style.setProperty('--color-accent', colors.accent);

  // Fonts
  if (fonts.heading) root.style.setProperty('--font-heading', fonts.heading);
  if (fonts.body)    root.style.setProperty('--font-body', fonts.body);

  // Radius
  if (theme.radius)  root.style.setProperty('--radius', theme.radius);

  // Spacing
  if (theme.spacing) root.style.setProperty('--spacing', theme.spacing);

  // Mode
  if (theme.mode) {
    root.setAttribute('data-theme', theme.mode);
    if (theme.mode === 'dark') root.classList.add('dark');
    else root.classList.remove('dark');
  }
}

/**
 * Clear theme (reset to defaults)
 */
export function resetTheme() {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const vars = [
    '--color-primary', '--color-primary-hover', '--color-secondary',
    '--color-background', '--color-background-alt',
    '--color-text', '--color-text-muted', '--color-border', '--color-accent',
    '--font-heading', '--font-body', '--radius', '--spacing',
  ];
  vars.forEach((v) => root.style.removeProperty(v));
  root.removeAttribute('data-theme');
  root.classList.remove('dark');
}

export default applyTheme;

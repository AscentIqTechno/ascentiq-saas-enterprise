import { Link } from 'react-router-dom';

const VARIANT_STYLES = {
  primary: {
    style: {
      backgroundColor: 'var(--color-primary)',
      color: '#fff',
    },
    className: 'shadow-sm hover:opacity-90',
  },
  emerald: {
    style: {
      backgroundColor: 'var(--color-primary)',
      color: '#fff',
    },
    className: 'shadow-sm hover:opacity-90',
  },
  outline: {
    style: {
      borderColor: 'var(--color-border)',
      color: 'var(--color-text)',
      backgroundColor: 'transparent',
      borderWidth: 1,
    },
    className: 'hover:opacity-80',
  },
  ghost: {
    style: { color: 'var(--color-text)' },
    className: 'hover:bg-background-alt',
  },
  danger: {
    style: { backgroundColor: '#EF4444', color: '#fff' },
    className: 'hover:opacity-90',
  },
};

const SIZES = {
  sm: 'px-3.5 py-2 text-sm',
  md: 'px-5 py-2.5 text-sm',
  lg: 'px-6 py-3 text-base',
};

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  to,
  href,
  type = 'button',
  disabled,
  loading,
  className = '',
  style: extraStyle = {},
  ...rest
}) {
  const v = VARIANT_STYLES[variant] || VARIANT_STYLES.primary;
  const base = `inline-flex items-center justify-center gap-2 rounded-xl font-semibold transition-all disabled:opacity-50 disabled:cursor-not-allowed ${v.className} ${SIZES[size]} ${className}`;
  const combinedStyle = { ...v.style, ...extraStyle };

  const content = (
    <>
      {loading && (
        <span className="w-4 h-4 border-2 border-white/40 border-t-white rounded-full animate-spin" />
      )}
      {children}
    </>
  );

  if (to && !disabled) {
    return <Link to={to} className={base} style={combinedStyle} {...rest}>{content}</Link>;
  }
  if (href && !disabled) {
    return <a href={href} className={base} style={combinedStyle} {...rest}>{content}</a>;
  }

  return (
    <button type={type} disabled={disabled || loading} className={base} style={combinedStyle} {...rest}>
      {content}
    </button>
  );
}

export default function Spinner({ size = 'md', className = '' }) {
  const sizes = { sm: 'w-4 h-4 border-2', md: 'w-8 h-8 border-2', lg: 'w-12 h-12 border-3' };
  return (
    <div
      className={`${sizes[size]} border-theme-border border-t-emerald-500 rounded-full animate-spin ${className}`}
    />
  );
}

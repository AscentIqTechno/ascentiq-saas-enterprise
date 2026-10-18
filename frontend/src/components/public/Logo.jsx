import { Link } from 'react-router-dom';

export default function Logo({ brand = {}, size = 'md', linkTo = '/' }) {
  const sizes = {
    sm: { text: 'text-lg', box: 'w-7 h-7 text-sm', gap: 'gap-2' },
    md: { text: 'text-xl', box: 'w-9 h-9 text-base', gap: 'gap-2.5' },
    lg: { text: 'text-2xl', box: 'w-11 h-11 text-lg', gap: 'gap-3' },
  };
  const s = sizes[size] || sizes.md;
  const name = brand?.name || 'AscentIQ';

  // If a real logo URL exists, use it
  if (brand?.logo) {
    return (
      <Link to={linkTo} className={`flex items-center ${s.gap}`}>
        <img src={brand.logo} alt={name} className={`h-9 ${s.text}`} />
      </Link>
    );
  }

  // Otherwise render a branded gradient box + name
  return (
    <Link to={linkTo} className={`flex items-center ${s.gap} group`}>
      <div
        className={`${s.box} rounded-xl  flex items-center justify-center font-black text-white shadow-md group-hover:scale-105 transition-transform`}
      >
        {brand?.logoEmoji || 'A'}
      </div>
      <span className={`${s.text} font-bold tracking-tight text-theme-text`}>
        {name}
      </span>
    </Link>
  );
}

import { Link, useNavigate, useLocation } from 'react-router-dom';
import { Menu, X } from 'lucide-react';
import { useState, useEffect } from 'react';
import { useAuth } from '../../hooks/useAuth.js';
import { useTranslation } from 'react-i18next';
import LanguageSwitcher from '../LanguageSwitcher.jsx';

const FALLBACK_LINKS = [
  { labelKey: 'nav.products', href: '#products' },
  { labelKey: 'nav.features', href: '#features' },
  { labelKey: 'nav.pricing', href: '#pricing' },
  { labelKey: 'nav.faq', href: '#faq' },
];

function BrandLogo({ brand }) {
  const name = brand?.name || brand?.shortName || 'AscentIQ';
  const logoUrl = brand?.logo || '';
  if (logoUrl) return <img src={logoUrl} alt={name} className="h-8 w-auto object-contain" />;
  return (
    <div className="w-8 h-8 rounded-lg flex items-center justify-center bg-[#0a0a0a] border border-white/15">
      <span className="text-white font-bold text-sm">{(name || 'A').charAt(0).toUpperCase()}</span>
    </div>
  );
}

export default function Navbar({ brand = {} }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { isAuthenticated } = useAuth();
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();

  const cmsLinks = brand?.nav?.links;
  const navLinks = (cmsLinks && cmsLinks.length > 0)
    ? cmsLinks.map((l) => ({ label: l.label, href: l.href }))
    : FALLBACK_LINKS.map((l) => ({ label: t(l.labelKey), href: l.href }));

  const brandName = brand?.name || brand?.shortName || 'AscentIQ';
  const tagline = brand?.tagline || 'Complete IT Hub Solution';

  const ctaText = brand?.nav?.ctaText || t('nav.getStarted', 'Get Started');
  const ctaHref = brand?.nav?.ctaHref || '/signup';
  const loginText = brand?.nav?.loginText || t('nav.login', 'Login');

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleAnchorClick = (e, href) => {
    e.preventDefault();
    setOpen(false);
    if (!href.startsWith('#')) { navigate(href); return; }
    const targetId = href.replace('#', '');
    if (location.pathname === '/') {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
      return;
    }
    navigate('/');
    setTimeout(() => {
      const el = document.getElementById(targetId);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }, 300);
  };

  const textColor = 'text-white';
  const hoverColor = 'hover:bg-white/10';
  const mutedColor = 'text-white/70';

  return (
    <header
      className={`fixed top-0 w-full z-50 transition-all duration-300 ${
        scrolled || open
          ? 'bg-[#0a0a0a]/90 backdrop-blur-xl border-b border-white/10 shadow-lg'
          : 'bg-transparent border-transparent'
      }`}
    >
      <div className="max-w-7xl mx-auto px-6 h-16 flex items-center justify-between">
        <Link to="/" className="flex items-center gap-3" onClick={() => setOpen(false)}>
          <BrandLogo brand={brand} />
          <div className="flex flex-col justify-center">
            <span className={`font-bold tracking-tight text-[15px] leading-tight ${textColor}`}>
              {brandName}
            </span>
            <span className="text-[11px] font-medium text-emerald-400 leading-tight mt-0.5">
              {tagline}
            </span>
          </div>
        </Link>

        <nav className="hidden md:flex items-center gap-1">
          {navLinks.map((l, i) => (
            <button
              key={l.href || l.label || i}
              onClick={(e) => handleAnchorClick(e, l.href || '#')}
              className={`px-4 py-2 text-sm font-medium rounded-full transition ${mutedColor} hover:text-emerald-500 ${hoverColor}`}
            >
              {l.label}
            </button>
          ))}
        </nav>

        <div className="hidden md:flex items-center gap-3">
          <LanguageSwitcher />
          {isAuthenticated ? (
            <Link to="/dashboard" className="px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold rounded-full transition">
              Dashboard
            </Link>
          ) : (
            <>
              <Link to="/login" className={`px-4 py-2 text-sm font-medium ${mutedColor} hover:text-emerald-500 transition`}>
                {loginText}
              </Link>
              <Link to={ctaHref} className="inline-flex items-center gap-2 px-5 py-2 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold rounded-full transition">
                {ctaText}
              </Link>
            </>
          )}
        </div>

        <button onClick={() => setOpen((s) => !s)} className={`md:hidden p-2 rounded-lg ${textColor}`}>
          {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </div>

      {open && (
        <div className="md:hidden border-t border-white/10 bg-[#0a0a0a] absolute w-full text-white">
          <div className="px-6 py-4 space-y-1">
            {navLinks.map((l, i) => (
              <button
                key={l.href || l.label || i}
                onClick={(e) => handleAnchorClick(e, l.href || '#')}
                className="block w-full text-left px-3 py-2.5 text-sm font-medium text-white/80 hover:text-white hover:bg-white/5 rounded-lg transition-colors"
              >
                {l.label}
              </button>
            ))}
            <div className="pt-3 border-t border-white/10 space-y-2">
              <div className="pb-2">
                <LanguageSwitcher />
              </div>
              {isAuthenticated ? (
                <Link to="/dashboard" onClick={() => setOpen(false)} className="block w-full text-center px-5 py-2.5 bg-emerald-500 text-white text-sm font-bold rounded-full">Dashboard</Link>
              ) : (
                <>
                  <Link to="/login" onClick={() => setOpen(false)} className="block w-full text-center px-5 py-2.5 border border-white/15 text-white hover:bg-white/5 text-sm font-semibold rounded-full transition-colors">
                    {loginText}
                  </Link>
                  <Link to={ctaHref} onClick={() => setOpen(false)} className="block w-full text-center px-5 py-2.5 bg-emerald-500 hover:bg-emerald-400 text-white text-sm font-bold rounded-full transition-colors">
                    {ctaText}
                  </Link>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}

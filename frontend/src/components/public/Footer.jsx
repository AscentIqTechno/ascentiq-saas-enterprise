import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { safeArray } from '../../utils/format.js';
import Logo from './Logo.jsx';

export default function Footer({ footer = {}, brand = {} }) {
  const { t } = useTranslation();
  const links = safeArray(footer?.links);
  const year = new Date().getFullYear();

  return (
    <footer className="relative overflow-hidden bg-[#0a0a0a] border-t border-white/5">
      <div
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(52,211,153,0.1) 0%, rgba(10,10,10,0) 100%)',
        }}
      />
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="grid gap-12 md:grid-cols-4">
          <div className="md:col-span-2">
            <div className="mb-5">
              <Logo brand={brand} size="md" />
            </div>
            <p className="text-sm leading-relaxed max-w-md text-white/50">
              {footer?.tagline || t('footer.tagline')}
            </p>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-5">
              {t('footer.products')}
            </h4>
            <ul className="space-y-3 text-sm text-white/50">
              <li><a href="#products" className="hover:text-emerald-400 transition-colors">{t('nav.products')}</a></li>
              <li><a href="#pricing" className="hover:text-emerald-400 transition-colors">{t('nav.pricing')}</a></li>
              <li><a href="#features" className="hover:text-emerald-400 transition-colors">{t('nav.features')}</a></li>
              <li><a href="#faq" className="hover:text-emerald-400 transition-colors">{t('nav.faq')}</a></li>
            </ul>
          </div>

          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-5">
              {t('footer.company')}
            </h4>
            <ul className="space-y-3 text-sm text-white/50">
              {links.length > 0 ? (
                links.map((l, i) => (
                  <li key={i}>
                    <a href={l?.href || '#'} className="hover:text-emerald-400 transition-colors">
                      {l?.label || 'Link'}
                    </a>
                  </li>
                ))
              ) : (
                <>
                  <li><Link to="/login" className="hover:text-emerald-400 transition-colors">{t('nav.login')}</Link></li>
                  <li><Link to="/signup" className="hover:text-emerald-400 transition-colors">{t('nav.getStarted')}</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>

        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>© {year} {brand?.name || 'AscentIQ'}. {t('footer.rights')}</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-emerald-400 transition-colors">{t('footer.privacy')}</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">{t('footer.terms')}</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">{t('footer.support')}</a>
          </div>
        </div>
      </div>
    </footer>
  );
}

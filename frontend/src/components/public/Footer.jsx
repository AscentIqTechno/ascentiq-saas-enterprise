import { Link } from 'react-router-dom';
import { safeArray } from '../../utils/format.js';
import Logo from './Logo.jsx';

export default function Footer({ footer = {}, brand = {} }) {
  const links = safeArray(footer?.links);
  const year = new Date().getFullYear();

  return (
    // 1. Removed old light theme classes, made the base background pure dark
    <footer className="relative overflow-hidden bg-[#0a0a0a] border-t border-white/5">
      
      {/* 2. Hero Gradient Glow (but mirrored from the bottom up) */}
      <div 
        aria-hidden="true"
        className="absolute inset-0 pointer-events-none"
        style={{
          background: 'radial-gradient(ellipse 80% 50% at 50% 100%, rgba(52,211,153,0.1) 0%, rgba(10,10,10,0) 100%)',
        }}
      />

      {/* 3. relative z-10 keeps content above the gradient */}
      <div className="relative z-10 max-w-7xl mx-auto px-6 py-16">
        <div className="grid gap-12 md:grid-cols-4">
          {/* Brand */}
          <div className="md:col-span-2">
            <div className="mb-5">
              <Logo brand={brand} size="md" />
            </div>
            <p className="text-sm leading-relaxed max-w-md text-white/50">
              The multi-app platform for modern teams. Build websites, manage
              teams, track projects, and grow leads — from one login.
            </p>
          </div>

          {/* Products */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-5">
              Products
            </h4>
            <ul className="space-y-3 text-sm text-white/50">
              <li><a href="#products" className="hover:text-emerald-400 transition-colors">All Products</a></li>
              <li><a href="#pricing" className="hover:text-emerald-400 transition-colors">Pricing</a></li>
              <li><a href="#features" className="hover:text-emerald-400 transition-colors">Features</a></li>
              <li><a href="#faq" className="hover:text-emerald-400 transition-colors">FAQ</a></li>
            </ul>
          </div>

          {/* Company */}
          <div>
            <h4 className="text-xs font-bold text-white uppercase tracking-widest mb-5">
              Company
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
                  <li><Link to="/login" className="hover:text-emerald-400 transition-colors">Login</Link></li>
                  <li><Link to="/signup" className="hover:text-emerald-400 transition-colors">Sign Up</Link></li>
                </>
              )}
            </ul>
          </div>
        </div>

        {/* Bottom Bar */}
        <div className="mt-14 pt-8 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-white/40">
          <p>© {year} {brand?.name || 'AscentIQ'}. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-emerald-400 transition-colors">Privacy</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Terms</a>
            <a href="#" className="hover:text-emerald-400 transition-colors">Support</a>
          </div>
        </div>
      </div>
    </footer>
  );
}
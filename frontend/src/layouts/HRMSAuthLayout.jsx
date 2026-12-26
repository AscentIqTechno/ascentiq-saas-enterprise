import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import HRMSSwitcher from '../pages/apps/hrms/components/HRMSSwitcher.jsx';

export default function HRMSAuthLayout({ children }) {
  const { t } = useTranslation();
  const { tenantSlug, appSlug = 'ascentiq-hrms' } = useParams();
  const base = tenantSlug ? `/apps/${tenantSlug}/${appSlug}` : '/apps/hrms';
  const loginPath = `${base}/login`;

  const [branding, setBranding] = useState(null);

  useEffect(() => {
    if (!tenantSlug) return;
    let cancelled = false;
    fetch(`/api/tenants/${tenantSlug}/apps/${appSlug}/branding`)
      .then(r => r.json())
      .then(d => { if (!cancelled && d?.allowed) setBranding(d.branding); })
      .catch(() => {});
    return () => { cancelled = true; };
  }, [tenantSlug, appSlug]);

  const brandColor = branding?.primaryColor || '#22C79A';
  const logoUrl = branding?.logoUrl || null;
  const appName = branding?.appName || 'AscentIQ HRMS';
  const wsName = branding?.workspaceName || '';

  return (
    <div className="min-h-screen flex flex-col text-white" style={{ background: "radial-gradient(circle at top, #0f241c 0%, #090d0b 55%, #060806 100%)" }}>
      <header className="w-full border-b border-white/10 bg-[#080c0a]/80 backdrop-blur">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between">
          <Link to={base} className="flex items-center gap-2.5">
            <div className="w-9 h-9 rounded-lg flex items-center justify-center text-white font-bold overflow-hidden flex-shrink-0" style={{ backgroundColor: logoUrl ? 'transparent' : brandColor }}>
              {logoUrl ? <img src={logoUrl} alt={wsName || appName} className="w-9 h-9 object-cover rounded-lg" /> : <span>{appName.charAt(0)}</span>}
            </div>
            <div className="leading-tight">
              <div className="text-sm font-semibold">{wsName || appName}</div>
              <div className="text-[10px] uppercase tracking-wider text-zinc-400">{wsName ? appName : t('auth.hrManagement', 'HR Management')}</div>
            </div>
          </Link>
          <div className="flex items-center gap-4">
            <HRMSSwitcher />
            <Link to={loginPath} className="text-sm text-zinc-400 hover:text-theme-text transition">{t('auth.login', 'Login')}</Link>
          </div>
        </div>
      </header>
      <main className="flex-1">{children}</main>
      <footer className="w-full border-t border-white/10 bg-[#080c0a]/80">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 py-4 flex items-center justify-between text-xs text-zinc-400">
          <div>© 2026 {appName}. {t('auth.allRightsReserved', 'All rights reserved.')}</div>
          <div className="flex gap-4">
            <Link to={base} className="hover:text-theme-text transition">{t('auth.home', 'Home')}</Link>
            <Link to={loginPath} className="hover:text-theme-text transition">{t('auth.login', 'Login')}</Link>
          </div>
        </div>
      </footer>
    </div>
  );
}

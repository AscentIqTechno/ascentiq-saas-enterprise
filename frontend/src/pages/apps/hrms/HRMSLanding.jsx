import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import hrmsI18n from "./i18n";
import {
  Users, Building2, Calendar, FileText, Wallet, Receipt,
  CheckCircle2, ArrowRight, Sparkles,
} from 'lucide-react';
import HRMSAuthLayout from '../../../layouts/HRMSAuthLayout.jsx';

const FEATURE_ICONS = [Users, Building2, Calendar, FileText, Wallet, Receipt];

export default function HRMSLanding() {
  const { tenantSlug, appSlug = "ascentiq-hrms" } = useParams();
  const loginPath =`/apps/${tenantSlug}/${appSlug}/login`;
  const { t } = useTranslation(undefined, { i18n: hrmsI18n });
  const features = t('landing.features', { returnObjects: true });
  const benefits = t('landing.benefits', { returnObjects: true });

  return (
    <HRMSAuthLayout>
      <section className="bg-background pt-16 pb-20">
        <div className="max-w-5xl mx-auto px-6 text-center">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-blue-50 border border-blue-100 text-xs font-medium text-blue-700 mb-8">
            <Sparkles className="w-3.5 h-3.5" />
            <span className="font-semibold">{t('landing.badgeNew')}</span>
            <span>{t('landing.badgeText')}</span>
          </div>

          <h1 className="text-4xl md:text-6xl font-black text-theme-text leading-[1.05] mb-6">
            {t('landing.heroTitle1')}{' '}
            <span className="bg-gradient-to-r from-blue-500 to-blue-700 bg-clip-text text-transparent">
              {t('landing.heroTitle2')}
            </span>
          </h1>

          <p className="text-lg md:text-xl text-theme-muted leading-relaxed max-w-2xl mx-auto mb-10">
            {t('landing.heroSubtitle')}
          </p>

          <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
            <Link
              to={`/apps/${tenantSlug}/${appSlug}/register`}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-blue-500 hover:bg-blue-600 text-white text-[15px] font-semibold rounded-full transition-all shadow-lg shadow-blue-500/20"
            >
              {t('landing.startTrial')}
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              to={loginPath}
              className="inline-flex items-center gap-2 px-7 py-3.5 text-theme-text hover:text-blue-600 text-[15px] font-semibold transition"
            >
              {t('landing.haveAccount')}
            </Link>
          </div>

          <p className="mt-8 text-sm text-theme-muted">
            {t('landing.footerNote')}
          </p>
        </div>
      </section>

      <section className="bg-background-alt py-20">
        <div className="max-w-6xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-theme-text mb-3">
              {t('landing.featuresTitle')}
            </h2>
            <p className="text-theme-muted max-w-2xl mx-auto">
              {t('landing.featuresSubtitle')}
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {Array.isArray(features) && features.map((f, i) => {
              const Icon = FEATURE_ICONS[i] || Users;
              return (
                <div
                  key={i}
                  className="bg-background rounded-2xl border border-theme-border p-6 hover:shadow-md transition"
                >
                  <div className="w-11 h-11 rounded-xl bg-blue-50 flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5 text-blue-600" />
                  </div>
                  <h3 className="text-base font-bold text-theme-text mb-1">{f.title}</h3>
                  <p className="text-sm text-theme-muted">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      <section className="bg-background py-20">
        <div className="max-w-4xl mx-auto px-6">
          <div className="text-center mb-14">
            <h2 className="text-3xl md:text-4xl font-bold text-theme-text mb-3">
              {t('landing.benefitsTitle')}
            </h2>
          </div>

          <div className="grid md:grid-cols-2 gap-4 mb-14">
            {Array.isArray(benefits) && benefits.map((b, i) => (
              <div key={i} className="flex items-start gap-3">
                <CheckCircle2 className="w-5 h-5 text-blue-500 flex-shrink-0 mt-0.5" />
                <span className="text-sm text-theme-text">{b}</span>
              </div>
            ))}
          </div>

          <div className="bg-gradient-to-br from-blue-500 to-blue-700 rounded-3xl p-8 md:p-12 text-white text-center">
            <h3 className="text-2xl md:text-3xl font-bold mb-3">{t('landing.ctaTitle')}</h3>
            <p className="text-blue-100 mb-8 max-w-lg mx-auto">
              {t('landing.ctaDesc')}
            </p>
            <Link
              to={`/apps/${tenantSlug}/${appSlug}/register`}
              className="inline-flex items-center gap-2 px-7 py-3.5 bg-white text-blue-600 font-semibold rounded-full hover:bg-blue-50 transition"
            >
              {t('landing.ctaButton')}
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>
    </HRMSAuthLayout>
  );
}

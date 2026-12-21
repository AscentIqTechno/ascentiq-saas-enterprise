import { Link } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

export default function NotFound() {
  const { t } = useTranslation();
  return (
    <div className="min-h-screen flex items-center justify-center bg-[#0a0a0a] text-white px-6">
      <div className="text-center max-w-md">
        <div className="text-8xl font-black text-emerald-400 mb-4">404</div>
        <h1 className="text-2xl font-bold mb-3">
          {t('notFound.title', 'Page not found')}
        </h1>
        <p className="text-white/60 mb-8">
          {t('notFound.description', 'The page you are looking for does not exist or you do not have access.')}
        </p>
        <Link
          to="/"
          className="inline-flex items-center gap-2 px-6 py-3 bg-emerald-500 hover:bg-emerald-400 text-white font-semibold rounded-full transition"
        >
          {t('notFound.goHome', 'Go Home')}
        </Link>
      </div>
    </div>
  );
}

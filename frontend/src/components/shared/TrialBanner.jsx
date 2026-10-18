import { Link } from 'react-router-dom';
import { Sparkles, AlertTriangle, ArrowRight } from 'lucide-react';
import { useSubscription } from '../../hooks/useSubscription.js';

export default function TrialBanner() {
  const { trial, subscriptions, apps, loading } = useSubscription();

  if (loading) return null;
  if (!trial.active) return null;

  // Count how many apps are STILL trialing
  const trialingCount = apps.filter((a) => {
    const sub = subscriptions.find((s) => s.productSlug === a.appSlug);
    return sub?.status === 'trialing';
  }).length;

  const activeCount = apps.filter((a) => {
    const sub = subscriptions.find((s) => s.productSlug === a.appSlug);
    return sub?.status === 'active';
  }).length;

  // If NO apps are trialing, hide the banner entirely
  if (trialingCount === 0) return null;

  const { daysLeft, expiringSoon, endsAt } = trial;
  const veryUrgent = daysLeft <= 3;

  const styles = veryUrgent
    ? { wrapper: 'bg-red-50 border-red-200', text: 'text-red-900', icon: 'text-red-600', link: 'text-red-700 hover:text-red-900' }
    : daysLeft <= 7
      ? { wrapper: 'bg-amber-50 border-amber-200', text: 'text-amber-900', icon: 'text-amber-600', link: 'text-amber-700 hover:text-amber-900' }
      : { wrapper: 'bg-blue-50 border-blue-200', text: 'text-blue-900', icon: 'text-blue-600', link: 'text-blue-700 hover:text-blue-900' };

  const Icon = veryUrgent ? AlertTriangle : Sparkles;

  // Tailored message
  const message = activeCount > 0
    ? `${trialingCount} app${trialingCount !== 1 ? 's' : ''} still in trial`
    : daysLeft === 0
      ? 'Your free trial ends today'
      : `${daysLeft} day${daysLeft !== 1 ? 's' : ''} left in your free trial`;

  return (
    <div className={`border-b ${styles.wrapper} px-6 py-3.5`}>
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-4 flex-wrap">
        <div className={`flex items-center gap-2.5 text-sm ${styles.text}`}>
          <Icon className={`w-4 h-4 ${styles.icon}`} />
          <span className="font-semibold">{message}</span>
          {endsAt && (
            <span className="text-xs opacity-70 hidden sm:inline">
              Ends {endsAt.toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
            </span>
          )}
        </div>
        <Link
          to="/dashboard/billing"
          className={`inline-flex items-center gap-1 text-xs font-semibold ${styles.link} transition`}
        >
          {veryUrgent ? 'Subscribe now' : 'Subscribe'}
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>
    </div>
  );
}

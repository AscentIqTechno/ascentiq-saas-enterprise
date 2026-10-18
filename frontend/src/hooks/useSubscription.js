import { useState, useEffect, useCallback } from 'react';
import { subscriptionApi } from '../api/subscriptionApi.js';
import { useAuth } from './useAuth.js';

export function useSubscription() {
  const { user, isAuthenticated } = useAuth();
  const [subs, setSubs] = useState([]);
  const [apps, setApps] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  const refetch = useCallback(async () => {
    if (!isAuthenticated) return;
    setLoading(true);
    setError(null);
    try {
      const [subsRes, appsRes] = await Promise.all([
        subscriptionApi.current(),
        subscriptionApi.myApps(),
      ]);
      setSubs(subsRes?.data || subsRes || []);
      setApps(appsRes?.data?.apps || appsRes?.apps || []);
    } catch (err) {
      setError(err?.response?.data?.message || err.message || 'Failed');
    } finally {
      setLoading(false);
    }
  }, [isAuthenticated]);

  useEffect(() => {
    refetch();
  }, [refetch]);

  // Calculate trial status
  const activeTrial = subs.find((s) => s.status === 'trialing');
  const trialEndsAt = activeTrial?.trialEnd ? new Date(activeTrial.trialEnd) : null;
  const daysLeft = trialEndsAt
    ? Math.max(0, Math.ceil((trialEndsAt - new Date()) / (1000 * 60 * 60 * 24)))
    : 0;
  const isTrialActive = !!activeTrial;
  const isTrialExpiringSoon = isTrialActive && daysLeft <= 3;
  const hasActiveSubscription = subs.some((s) => s.status === 'active');

  return {
    subscriptions: subs,
    apps,
    loading,
    error,
    refetch,
    trial: {
      active: isTrialActive,
      endsAt: trialEndsAt,
      daysLeft,
      expiringSoon: isTrialExpiringSoon,
    },
    hasActiveSubscription,
  };
}

export default useSubscription;

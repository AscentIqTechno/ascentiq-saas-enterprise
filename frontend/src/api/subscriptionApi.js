import api, { unwrap } from './client.js';

export const subscriptionApi = {
  // Trial + subscriptions
  startTrial: (products = []) =>
    unwrap(api.post('/subscriptions/trial', { products })),

  current: () =>
    unwrap(api.get('/subscriptions/current')),

  myApps: () =>
    unwrap(api.get('/subscriptions/apps')),

  activateApp: (appSlug, planSlug = null) =>
    unwrap(api.post(`/subscriptions/apps/${appSlug}`, { planSlug })),

  deactivateApp: (appSlug) =>
    unwrap(api.delete(`/subscriptions/apps/${appSlug}`)),
};

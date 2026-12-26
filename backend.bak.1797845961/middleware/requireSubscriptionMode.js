import { getSettings } from '../services/platform/index.js';
import { fail } from '../utils/apiResponse.js';

export async function requireSubscriptionMode(_req, res, next) {
  try {
    const s = await getSettings();
    if (!s.subscriptionsEnabled) {
      return fail(res, 'Subscriptions are temporarily disabled. All apps are free during this period.', 503);
    }
    next();
  } catch (err) {
    next(err);
  }
}

export async function requireSignupOpen(_req, res, next) {
  try {
    const s = await getSettings();
    if (!s.signupOpen) {
      return fail(res, 'Signups are temporarily closed. Please try again later.', 503);
    }
    next();
  } catch (err) {
    next(err);
  }
}

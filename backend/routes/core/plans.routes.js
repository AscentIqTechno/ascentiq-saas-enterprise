import { Router } from 'express';
import { asyncHandler } from '../../utils/asyncHandler.js';
import { ok, fail } from '../../utils/apiResponse.js';
import { Plan } from '../../models/core/Plan.js';

const router = Router();

const SUPPORTED = ['en', 'zh', 'ja', 'hi'];

const getLocale = (req) => {
  const l = (req.query.locale || 'en').toLowerCase();
  return SUPPORTED.includes(l) ? l : 'en';
};

const applyLocale = (plan, locale) => {
  if (locale === 'en' || !plan?.translations?.[locale]) return plan;
  const tr = plan.translations[locale];
  return {
    ...plan,
    name: tr.name || plan.name,
    description: tr.description || plan.description,
    features: tr.features || plan.features,
  };
};

router.get('/', asyncHandler(async (req, res) => {
  const locale = getLocale(req);
  const filter = { isActive: true };
  if (req.query.productSlug) filter.productSlug = req.query.productSlug;
  if (req.query.interval) filter.interval = req.query.interval;

  const plans = await Plan.find(filter)
    .select('slug productSlug name description price currency interval features limits trialDays isPopular sortOrder translations')
    .sort({ productSlug: 1, interval: 1, sortOrder: 1 })
    .lean();

  return ok(res, { plans: plans.map((p) => applyLocale(p, locale)) });
}));

router.get('/:slug', asyncHandler(async (req, res) => {
  const locale = getLocale(req);
  const plan = await Plan.findOne({ slug: req.params.slug, isActive: true }).lean();
  if (!plan) return fail(res, 'Plan not found', 404);
  return ok(res, { plan: applyLocale(plan, locale) });
}));

export default router;

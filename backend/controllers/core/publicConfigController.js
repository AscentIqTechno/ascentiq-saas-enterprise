import { SiteContent } from '../../models/core/SiteContent.js';
import { Product } from '../../models/core/Product.js';
import { Category } from '../../models/core/Category.js';
import { Template } from '../../models/core/Template.js';
import { getSettings } from '../../services/platform/index.js';
import { env } from '../../config/env.js';
import { CMS_KEYS } from '../../config/constants.js';
import { ok } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

const SUPPORTED = ['en', 'zh', 'ja', 'hi'];

const applyLocale = (doc, locale) => {
  if (locale === 'en' || !doc?.translations?.[locale]) return doc;
  const tr = doc.translations[locale];
  return {
    ...doc,
    name: tr.name || doc.name,
    tagline: tr.tagline || doc.tagline,
    description: tr.description || doc.description,
    pricingLabel: tr.pricingLabel || doc.pricingLabel,
    badge: tr.badge || doc.badge,
    features: tr.features || doc.features,
  };
};

export const getPublicConfig = asyncHandler(async (req, res) => {
  let locale = (req.query.locale || 'en').toLowerCase();
  if (!SUPPORTED.includes(locale)) locale = 'en';

  const productLimit = Math.min(Number(req.query.productLimit) || 50, 100);

  const fetchContent = async (key, loc) =>
    SiteContent.findOne({ key, locale: loc }).lean();

  const fetchWithFallback = async (key) => {
    let doc = await fetchContent(key, locale);
    if (!doc && locale !== 'en') {
      doc = await fetchContent(key, 'en');
    }
    return doc;
  };

  const [content, themePage, categories, products, templates, settings] = await Promise.all([
    fetchWithFallback(CMS_KEYS.HOMEPAGE),
    fetchWithFallback(CMS_KEYS.THEME || 'theme'),
    Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Product.find({ isActive: true }).sort({ sortOrder: 1 }).limit(productLimit).lean(),
    Template.find({ status: 'published' }).sort({ sortOrder: 1 }).limit(20).lean(),
    getSettings(),
  ]);

  const live = content?.isPublished ? content.published : content?.draft || {};
  const themeLive = themePage?.isPublished ? themePage.published : themePage?.draft || {};
  const theme = Object.keys(themeLive).length > 0 ? themeLive : (live.theme || {});

  const locCategories = categories.map((c) => applyLocale(c, locale));
  const locProducts = products.map((p) => applyLocale(p, locale));

  const groupedCategories = locCategories
    .map((c) => ({
      ...c,
      products: locProducts.filter((p) => p.category === c.slug),
    }))
    .filter((c) => c.products.length > 0);

  const featured = locProducts.filter((p) => p.isFeatured).slice(0, 8);

  return ok(res, {
    platform: {
      name: live?.brand?.name || env.platformName || 'AscentIQ',
      shortName: live?.brand?.shortName || live?.brand?.name || env.platformName || 'AscentIQ',
      tagline: live?.brand?.tagline || '',
      logo: live?.brand?.logo || '',
      logoEmoji: live?.brand?.logoEmoji || '',
      domain: env.platformDomain,
      version: '1.0.0',
      locale,
    },
    flags: {
      subscriptionsEnabled: settings.subscriptionsEnabled,
      freeMode: settings.freeMode,
      trialDays: settings.trialDays,
      signupOpen: settings.signupOpen,
      maintenanceMode: settings.maintenanceMode,
    },
    announcement: settings.announcement,
    content: live,
    theme,
    categories: groupedCategories,
    featured,
    templates: templates.map((t) => ({
      slug: t.slug,
      name: t.name,
      category: t.category,
      description: t.description,
      icon: t.icon,
      color: t.color,
      image: t.image,
      isFeatured: t.isFeatured,
    })),
    counts: {
      categories: categories.length,
      products: products.length,
      featured: featured.length,
      templates: templates.length,
    },
  });
});

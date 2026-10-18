import { SiteContent } from '../../models/core/SiteContent.js';
import { Product } from '../../models/core/Product.js';
import { Category } from '../../models/core/Category.js';
import { Template } from '../../models/core/Template.js';
import { getSettings } from '../../services/platform/index.js';
import { env } from '../../config/env.js';
import { CMS_KEYS } from '../../config/constants.js';
import { ok } from '../../utils/apiResponse.js';
import { asyncHandler } from '../../utils/asyncHandler.js';

export const getPublicConfig = asyncHandler(async (req, res) => {
  const locale = req.query.locale || 'en';
  const productLimit = Math.min(Number(req.query.productLimit) || 50, 100);

  const [content, themePage, categories, products, templates, settings] = await Promise.all([
    SiteContent.findOne({ key: CMS_KEYS.HOMEPAGE, locale }).lean(),
    SiteContent.findOne({ key: CMS_KEYS.THEME || 'theme', locale }).lean(),
    Category.find({ isActive: true }).sort({ sortOrder: 1 }).lean(),
    Product.find({ isActive: true }).sort({ sortOrder: 1 }).limit(productLimit).lean(),
    Template.find({ status: 'published' }).sort({ sortOrder: 1 }).limit(20).lean(),
    getSettings(),
  ]);

  const live = content?.isPublished ? content.published : content?.draft || {};
  // Read theme from dedicated theme page (fallback to homepage.theme for backwards compatibility)
  const themeLive = themePage?.isPublished ? themePage.published : themePage?.draft || {};
  const theme = Object.keys(themeLive).length > 0 ? themeLive : (live.theme || {});

  const groupedCategories = categories
    .map((c) => ({
      ...c,
      products: products.filter((p) => p.category === c.slug),
    }))
    .filter((c) => c.products.length > 0);  // Hide empty categories

  const featured = products.filter((p) => p.isFeatured).slice(0, 8);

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

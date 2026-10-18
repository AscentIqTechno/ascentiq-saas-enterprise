import { Site } from '../../../models/core/Site.js';
import { generateHtmlPreview } from '../../../services/builder/htmlPreviewService.js';
import { resolveTheme } from '../../../services/builder/themeService.js';
import { loadDesignTemplate } from '../../../services/builder/generatorService.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';

async function renderPreview(site, res) {
  const tenant = site.tenantId ? await Tenant.findById(site.tenantId) : null;
  const design = await loadDesignTemplate(site.designTemplate);
  const siteThemePlain = site.theme?.toObject ? site.theme.toObject() : site.theme;

  const resolvedTheme = resolveTheme({
    designTheme: design.theme || {},
    tenantBranding: tenant?.branding || {},
    siteTheme: siteThemePlain,
  });

  const html = generateHtmlPreview({ site, theme: resolvedTheme });

  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  res.setHeader('Cache-Control', 'no-store, no-cache, must-revalidate, max-age=0');
  res.setHeader('Pragma', 'no-cache');
  res.setHeader('Expires', '0');
  res.setHeader('X-Frame-Options', 'ALLOWALL');
  res.setHeader('Content-Security-Policy', "frame-ancestors *");
  res.send(html);
}

// Authenticated preview (from builder)
export const previewHtml = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);
  return renderPreview(site, res);
});

// Public preview (accessed by slug — for iframe embedding)
export const previewHtmlPublic = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ slug: req.params.slug, isActive: true });
  if (!site) return fail(res, 'Site not found', 404);
  return renderPreview(site, res);
});

import { Site } from '../../../models/core/Site.js';
import { BuilderSiteVersion } from '../../../models/apps/builder/index.js';
import { loadDesignTemplate, listDesignTemplates } from '../../../services/builder/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { uniqueSlug } from '../../../utils/slug.js';
import { log as auditLog } from '../../../services/audit/index.js';

// ── Public: list design templates ──
export const listTemplates = asyncHandler(async (_req, res) => {
  const templates = await listDesignTemplates();
  return ok(res, { templates, count: templates.length });
});

// ── Create site ──
export const createSite = asyncHandler(async (req, res) => {
  const { name, description, designTemplate, framework } = req.body;

  const slug = await uniqueSlug(name, async (s) => {
    const exists = await Site.findOne({ tenantId: req.tenant._id, slug: s });
    return !!exists;
  });

  const design = await loadDesignTemplate(designTemplate || 'business-portfolio');
  const defaults = design.defaultContent || {};

  const site = await Site.create({
    ownerId: req.user._id,
    tenantId: req.tenant._id,
    slug,
    name,
    description: description || '',
    designTemplate: design.slug,
    framework: framework || 'react-vite',
    theme: design.theme || {},
    sections: design.sections || [],
    content: {
      brand: defaults.brand || {},
      sections: defaults.sections || [],
    },
  });

  await auditLog({
    action: 'builder.site_created',
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    entity: 'Site',
    entityId: site._id,
    req,
    message: `Site created: ${site.slug}`,
  });

  return ok(res, { site }, 'Site created', 201);
});

// ── List my sites ──
export const listSites = asyncHandler(async (req, res) => {
  const sites = await Site.find({ tenantId: req.tenant._id, isActive: true })
    .sort({ updatedAt: -1 })
    .lean();
  return ok(res, { sites, count: sites.length });
});

// ── Get one ──
export const getSite = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);
  return ok(res, { site });
});

// ── Update site ──
export const updateSite = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  const allowed = ['name', 'description', 'designTemplate', 'framework', 'theme', 'content', 'sections', 'isPublic'];
  for (const k of allowed) {
    if (req.body[k] !== undefined) site[k] = req.body[k];
  }

  await site.save();

  await auditLog({
    action: 'builder.site_updated',
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    entity: 'Site',
    entityId: site._id,
    req,
    message: `Site updated: ${site.slug}`,
  });

  return ok(res, { site }, 'Site updated');
});

// ── Update theme only ──
export const updateTheme = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  // Merge incoming theme with existing
  const existing = site.theme?.toObject?.() ?? site.theme ?? {};
  const incoming = req.body.theme || {};
  site.theme = {
    ...existing,
    ...incoming,
    colors: { ...(existing.colors || {}), ...(incoming.colors || {}) },
    fonts: { ...(existing.fonts || {}), ...(incoming.fonts || {}) },
  };

  await site.save();
  return ok(res, { theme: site.theme }, 'Theme updated');
});

// ── Delete site ──
export const deleteSite = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  site.isActive = false;
  await site.save();

  await auditLog({
    action: 'builder.site_deleted',
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    entity: 'Site',
    entityId: site._id,
    req,
    message: `Site deleted: ${site.slug}`,
  });

  return ok(res, null, 'Site deleted');
});

// ── List versions ──
export const listVersions = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  const versions = await BuilderSiteVersion.find({ siteId: site._id })
    .sort({ version: -1 })
    .select('-content -theme')
    .lean();

  return ok(res, { versions, count: versions.length });
});

import { Site } from '../../../models/core/Site.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { log as auditLog } from '../../../services/audit/index.js';

/**
 * GET /api/apps/builder/sites/:id/content
 * Returns the site's sections + brand for the content editor.
 */
export const getContent = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  const sections = site.content?.sections || [];
  const brand = site.content?.brand || {};

  return ok(res, {
    sections,
    brand,
    theme: site.theme || {},
  });
});

/**
 * PATCH /api/apps/builder/sites/:id/content
 * Body: { sections: [...], brand: {...} }
 * Saves edited content.
 */
export const updateContent = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  const { sections, brand } = req.body;

  if (sections && Array.isArray(sections)) {
    site.content = {
      ...(site.content || {}),
      sections,
    };
    site.sections = sections.map((s) => s.key);
  }

  if (brand && typeof brand === 'object') {
    site.content = {
      ...(site.content || {}),
      brand: { ...(site.content?.brand || {}), ...brand },
    };
  }

  site.markModified('content');
  await site.save();

  await auditLog({
    action: 'builder.content_updated',
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    entity: 'Site',
    entityId: site._id,
    req,
    meta: { sectionCount: site.content?.sections?.length },
    message: `Content updated: ${site.slug}`,
  });

  return ok(res, {
    sections: site.content?.sections || [],
    brand: site.content?.brand || {},
  }, 'Content saved');
});

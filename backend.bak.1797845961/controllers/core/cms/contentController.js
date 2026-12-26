import { SiteContent } from '../../../models/core/SiteContent.js';
import { SiteContentRevision } from '../../../models/core/SiteContentRevision.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { AUDIT_ACTIONS, CMS_KEYS } from '../../../config/constants.js';

const ALLOWED_KEYS = Object.values(CMS_KEYS);

function mergeDeep(target = {}, source = {}) {
  const out = { ...target };
  for (const [k, v] of Object.entries(source)) {
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      out[k] = mergeDeep(target[k] || {}, v);
    } else {
      out[k] = v;
    }
  }
  return out;
}

export const listContent = asyncHandler(async (_req, res) => {
  const items = await SiteContent.find().select('key locale isPublished version publishedAt updatedAt').lean();
  return ok(res, { items });
});

export const getDraft = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const locale = req.query.locale || 'en';

  if (!ALLOWED_KEYS.includes(key)) return fail(res, `Unknown content key: ${key}`, 404);

  let doc = await SiteContent.findOne({ key, locale });
  if (!doc) doc = await SiteContent.create({ key, locale, draft: {}, published: {}, createdBy: req.user._id });

  return ok(res, { key, locale, draft: doc.draft, published: doc.published, isPublished: doc.isPublished, version: doc.version, seo: doc.seo });
});

export const updateDraft = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { locale = 'en', patch = {}, sections, seo } = req.body;

  if (!ALLOWED_KEYS.includes(key)) return fail(res, `Unknown content key: ${key}`, 404);

  let doc = await SiteContent.findOne({ key, locale });
  if (!doc) doc = await SiteContent.create({ key, locale, createdBy: req.user._id });

  doc.draft = mergeDeep(doc.draft?.toObject?.() ?? doc.draft ?? {}, patch);
  if (sections) doc.draft.sections = sections;
  if (seo) doc.seo = { ...(doc.seo?.toObject?.() ?? doc.seo ?? {}), ...seo };
  doc.updatedBy = req.user._id;
  doc.markModified('draft');
  await doc.save();

  await auditLog({
    action: AUDIT_ACTIONS.CMS_DRAFT_UPDATED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { key, locale },
    message: `Draft updated: ${key}`,
  });

  return ok(res, { key, locale, draft: doc.draft }, 'Draft saved');
});

export const publish = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { locale = 'en', message = '' } = req.body;

  const doc = await SiteContent.findOne({ key, locale });
  if (!doc) return fail(res, 'Content not found', 404);

  await doc.publish(req.user._id);

  await SiteContentRevision.updateMany(
    { contentKey: key, locale, isCurrent: true },
    { isCurrent: false }
  );

  await SiteContentRevision.create({
    contentKey: key,
    locale,
    version: doc.version,
    snapshot: doc.published,
    seo: doc.seo,
    publishedBy: req.user._id,
    message,
    isCurrent: true,
  });

  await auditLog({
    action: AUDIT_ACTIONS.CMS_PUBLISHED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { key, locale, version: doc.version },
    message: `Published ${key} v${doc.version}`,
  });

  return ok(res, { key, locale, version: doc.version, publishedAt: doc.publishedAt }, `Published v${doc.version}`);
});

export const listRevisions = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const locale = req.query.locale || 'en';

  const items = await SiteContentRevision.find({ contentKey: key, locale })
    .sort({ version: -1 })
    .limit(50)
    .select('version message publishedBy isCurrent createdAt')
    .lean();

  return ok(res, { revisions: items });
});

export const revertToVersion = asyncHandler(async (req, res) => {
  const { key } = req.params;
  const { version, locale = 'en' } = req.body;

  const revision = await SiteContentRevision.findOne({ contentKey: key, locale, version });
  if (!revision) return fail(res, `Version ${version} not found`, 404);

  const doc = await SiteContent.findOne({ key, locale });
  if (!doc) return fail(res, 'Content not found', 404);

  doc.draft = revision.snapshot;
  doc.updatedBy = req.user._id;
  doc.markModified('draft');
  await doc.save();

  await auditLog({
    action: AUDIT_ACTIONS.CMS_REVERTED,
    actorId: req.user._id,
    actorEmail: req.user.email,
    req,
    meta: { key, locale, version },
    message: `Reverted to v${version}`,
  });

  return ok(res, { key, locale, revertedTo: version, draft: doc.draft }, `Reverted to v${version}`);
});

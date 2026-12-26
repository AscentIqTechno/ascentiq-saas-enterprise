import { Site } from '../../../models/core/Site.js';
import { BuilderSiteVersion } from '../../../models/apps/builder/index.js';
import {
  generateSiteSpec,
  validateSpec,
  writeBlueprintFiles,
  loadDesignTemplate,
  zipFolder,
  getFolderStats,
} from '../../../services/builder/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { uniqueSlug } from '../../../utils/slug.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { logger } from '../../../config/logger.js';
import path from 'path';

const DATA_DIR = path.resolve('./data/apps');

export const generateFromPrompt = asyncHandler(async (req, res) => {
  const { prompt, create = false } = req.body;

  if (!prompt || prompt.length < 10) {
    return fail(res, 'Prompt must be at least 10 characters', 400);
  }

  let aiResult;
  try {
    aiResult = await generateSiteSpec(prompt);
  } catch (err) {
    logger.error('AI generation failed:', err.message);
    return fail(res, `AI failed: ${err.message}`, 500);
  }

  const spec = aiResult.spec;

  const validation = validateSpec(spec);
  if (!validation.ok) {
    return fail(res, 'AI generated invalid spec', 422, validation.errors);
  }

  if (!create) {
    return ok(res, { spec, usage: aiResult.usage }, 'Site spec generated (preview only)');
  }

  const slug = await uniqueSlug(spec.slug || spec.name, async (s) => {
    const exists = await Site.findOne({ tenantId: req.tenant._id, slug: s });
    return !!exists;
  });

  const design = await loadDesignTemplate(spec.designTemplate || 'business-portfolio');

  const site = await Site.create({
    ownerId: req.user._id,
    tenantId: req.tenant._id,
    slug,
    name: spec.name,
    description: spec.description || '',
    designTemplate: design.slug,
    framework: 'react-vite',
    theme: {
      colors: {
        primary: spec.theme.colors.primary,
        secondary: spec.theme.colors.secondary,
        background: spec.theme.colors.background,
        text: spec.theme.colors.text,
        textMuted: spec.theme.colors.textMuted || '#64748B',
        border: spec.theme.colors.border || '#E5E7EB',
      },
      fonts: spec.theme.fonts,
      radius: spec.theme.radius || '12px',
    },
    sections: spec.sections.map((s) => s.key),
    content: { brand: spec.brand, sections: spec.sections },
  });

  const nextVersion = 1;
  const versionDir = path.join(DATA_DIR, site._id.toString(), `v${nextVersion}`);
  const filesDir = path.join(versionDir, 'files');
  const zipPath = path.join(versionDir, 'output.zip');

  const versionDoc = await BuilderSiteVersion.create({
    siteId: site._id,
    version: nextVersion,
    content: site.content,
    theme: site.theme,
    framework: site.framework,
    designTemplate: site.designTemplate,
    filesPath: filesDir,
    zipPath,
    status: 'generating',
    generatedBy: req.user._id,
    changelog: `AI: ${prompt.slice(0, 60)}`,
  });

  try {
    await writeBlueprintFiles({
      spec,
      designTheme: design.theme || {},
      tenantBranding: req.tenant.branding || {},
      outputDir: filesDir,
    });

    const { fileCount, sizeBytes } = await getFolderStats(filesDir);
    const zipResult = await zipFolder(filesDir, zipPath);

    versionDoc.status = 'ready';
    versionDoc.fileCount = fileCount;
    versionDoc.sizeBytes = zipResult.size;
    await versionDoc.save();

    site.currentVersion = nextVersion;
    site.status = 'generated';
    site.lastGeneratedAt = new Date();
    await site.save();

    await auditLog({
      action: 'builder.ai_created',
      actorId: req.user._id,
      actorEmail: req.user.email,
      tenantId: req.tenant._id,
      entity: 'Site',
      entityId: site._id,
      req,
      meta: { prompt: prompt.slice(0, 200), tokens: aiResult.usage },
      message: `AI created site: ${site.slug}`,
    });

    return ok(res, {
      site,
      version: versionDoc.version,
      fileCount,
      sizeBytes,
      aiUsage: aiResult.usage,
    }, `AI site created: ${site.name}`, 201);
  } catch (err) {
    logger.error('Blueprint write failed:', err.message);
    versionDoc.status = 'failed';
    versionDoc.error = err.message;
    await versionDoc.save();
    return fail(res, `Generation failed: ${err.message}`, 500);
  }
});

/**
 * POST /api/apps/builder/sites/:id/ai-edit
 * Body: { instructions: "Make the menu vegan..." }
 * Updates site content by re-running AI on current content + new instructions.
 */
export const editWithAI = asyncHandler(async (req, res) => {
  const { instructions } = req.body;
  if (!instructions || instructions.length < 5) {
    return fail(res, 'Instructions must be at least 5 characters', 400);
  }

  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  const currentContent = site.content?.toObject ? site.content.toObject() : site.content;
  const currentTheme = site.theme?.toObject ? site.theme.toObject() : site.theme;

  // Build a prompt that includes current state + instructions
  const editPrompt = `CURRENT SITE CONTENT:
${JSON.stringify({
  name: site.name,
  brand: currentContent?.brand,
  sections: currentContent?.sections,
}, null, 2)}

USER INSTRUCTION:
${instructions}

Apply the instruction to the content above. Keep everything else the same unless explicitly changed.
Return the complete updated content in the same JSON shape.`;

  let aiResult;
  try {
    aiResult = await generateSiteSpec(editPrompt);
  } catch (err) {
    logger.error('AI edit failed:', err.message);
    return fail(res, `AI edit failed: ${err.message}`, 500);
  }

  const spec = aiResult.spec;

  // Merge — only update brand + sections if AI returned them
  if (spec.brand) {
    site.content.brand = { ...site.content.brand, ...spec.brand };
  }
  if (Array.isArray(spec.sections) && spec.sections.length > 0) {
    site.content.sections = spec.sections;
    site.sections = spec.sections.map((s) => s.key);
  }
  if (spec.theme) {
    site.theme = {
      ...(currentTheme || {}),
      colors: { ...(currentTheme?.colors || {}), ...(spec.theme.colors || {}) },
      fonts: { ...(currentTheme?.fonts || {}), ...(spec.theme.fonts || {}) },
    };
  }
  if (spec.name) site.name = spec.name;

  site.markModified('content');
  site.markModified('theme');
  await site.save();

  await auditLog({
    action: 'builder.ai_edited',
    actorId: req.user._id,
    actorEmail: req.user.email,
    tenantId: req.tenant._id,
    entity: 'Site',
    entityId: site._id,
    req,
    meta: { instructions: instructions.slice(0, 200), tokens: aiResult.usage },
    message: `AI edited: ${site.slug}`,
  });

  return ok(res, {
    content: site.content,
    theme: site.theme,
    aiUsage: aiResult.usage,
  }, 'Content updated with AI');
});

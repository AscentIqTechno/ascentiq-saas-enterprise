import path from 'path';
import { fileURLToPath } from 'url';
import { Site } from '../../../models/core/Site.js';
import { Tenant } from '../../../models/core/Tenant.js';
import { BuilderSiteVersion } from '../../../models/apps/builder/index.js';
import { generateProject, zipFolder, getFolderStats, loadDesignTemplate } from '../../../services/builder/index.js';
import { ok, fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';
import { log as auditLog } from '../../../services/audit/index.js';
import { logger } from '../../../config/logger.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const BACKEND_ROOT = path.resolve(__dirname, '..', '..', '..');
const DATA_DIR = path.join(BACKEND_ROOT, 'data', 'apps');

export const generate = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  const tenant = req.tenant;
  const design = await loadDesignTemplate(site.designTemplate);

  const nextVersion = (site.currentVersion || 0) + 1;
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
    changelog: req.body.changelog || '',
  });

  try {
    const result = await generateProject({
      site,
      designTheme: design.theme || {},
      tenantBranding: tenant.branding || {},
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
      action: 'builder.site_generated',
      actorId: req.user._id,
      actorEmail: req.user.email,
      tenantId: req.tenant._id,
      entity: 'Site',
      entityId: site._id,
      req,
      meta: { version: nextVersion, fileCount, sizeBytes },
      message: `Generated v${nextVersion}`,
    });

    return ok(
      res,
      {
        version: versionDoc.version,
        status: versionDoc.status,
        fileCount,
        sizeBytes,
        downloadUrl: `/api/apps/builder/sites/${site._id}/versions/${nextVersion}/download`,
      },
      `Generated v${nextVersion}`,
      201
    );
  } catch (err) {
    logger.error('Generation failed:', err.message);
    versionDoc.status = 'failed';
    versionDoc.error = err.message;
    await versionDoc.save();
    return fail(res, `Generation failed: ${err.message}`, 500);
  }
});

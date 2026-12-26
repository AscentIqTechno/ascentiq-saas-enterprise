import fs from 'fs';
import { Site } from '../../../models/core/Site.js';
import { BuilderSiteVersion } from '../../../models/apps/builder/index.js';
import { fail } from '../../../utils/apiResponse.js';
import { asyncHandler } from '../../../utils/asyncHandler.js';

export const downloadVersion = asyncHandler(async (req, res) => {
  const site = await Site.findOne({ _id: req.params.id, tenantId: req.tenant._id });
  if (!site) return fail(res, 'Site not found', 404);

  const version = await BuilderSiteVersion.findOne({
    siteId: site._id,
    version: Number(req.params.version),
  });

  if (!version) return fail(res, 'Version not found', 404);
  if (version.status !== 'ready') return fail(res, `Version not ready (${version.status})`, 400);
  if (!fs.existsSync(version.zipPath)) return fail(res, 'ZIP file missing on server', 500);

  const filename = `${site.slug}-v${version.version}.zip`;
  res.setHeader('Content-Type', 'application/zip');
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  res.setHeader('Content-Length', version.sizeBytes);

  fs.createReadStream(version.zipPath).pipe(res);
});

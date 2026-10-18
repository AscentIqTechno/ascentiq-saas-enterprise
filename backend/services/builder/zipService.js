import fs from 'fs';
import path from 'path';
import { ZipArchive } from 'archiver';
import { logger } from '../../config/logger.js';

if (typeof ZipArchive !== 'function') {
  throw new Error('archiver: ZipArchive not available — check archiver version');
}

export async function zipFolder(sourceDir, outputZipPath) {
  return new Promise((resolve, reject) => {
    const output = fs.createWriteStream(outputZipPath);
    const archive = new ZipArchive({ zlib: { level: 9 } });

    output.on('close', () => {
      logger.info(`ZIP: ${outputZipPath} (${archive.pointer()} bytes)`);
      resolve({ path: outputZipPath, size: archive.pointer() });
    });

    output.on('error', (err) => {
      logger.error('ZIP output error:', err.message);
      reject(err);
    });

    archive.on('error', (err) => {
      logger.error('ZIP archive error:', err.message);
      reject(err);
    });

    archive.on('warning', (err) => {
      if (err.code === 'ENOENT') logger.warn('ZIP warning:', err.message);
      else reject(err);
    });

    archive.pipe(output);
    archive.directory(sourceDir, false);
    archive.finalize();
  });
}

export async function getFolderStats(dir) {
  let fileCount = 0;
  let sizeBytes = 0;

  async function walk(current) {
    const entries = await fs.promises.readdir(current, { withFileTypes: true });
    for (const e of entries) {
      const full = path.join(current, e.name);
      if (e.isDirectory()) await walk(full);
      else {
        const stat = await fs.promises.stat(full);
        fileCount++;
        sizeBytes += stat.size;
      }
    }
  }

  await walk(dir);
  return { fileCount, sizeBytes };
}

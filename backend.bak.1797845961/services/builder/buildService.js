import { exec } from 'child_process';
import { promisify } from 'util';
import fs from 'fs/promises';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { fileURLToPath } from 'node:url';
import path from 'node:path';
const BACKEND_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');

const execAsync = promisify(exec);

export async function buildGeneratedSite(filesDir) {
  const start = Date.now();
  logger.info(`Building site at: ${filesDir}`);

  await fs.access(path.join(filesDir, 'package.json'));

  try {
    logger.info('  → npm install...');
    await execAsync('npm install --no-audit --no-fund', {
      cwd: filesDir,
      timeout: env.builder?.buildTimeoutMs || 300000,
      maxBuffer: 10 * 1024 * 1024,
    });

    logger.info('  → npm run build...');
    await execAsync('npm run build', {
      cwd: filesDir,
      timeout: env.builder?.buildTimeoutMs || 300000,
      maxBuffer: 10 * 1024 * 1024,
    });

    const distDir = path.join(filesDir, 'dist');
    await fs.access(distDir);

    const elapsed = Date.now() - start;
    logger.info(`Build complete in ${elapsed}ms → ${distDir}`);
    return { ok: true, distDir, elapsed };
  } catch (err) {
    logger.error(`Build failed: ${err.message}`);
    return { ok: false, error: err.message, stdout: err.stdout?.slice(0, 2000), stderr: err.stderr?.slice(0, 2000) };
  }
}

export async function publishDist(distDir, slug) {
  const publishDir = path.resolve(BACKEND_ROOT, 'data', 'published', slug);
  await fs.rm(publishDir, { recursive: true, force: true });
  await fs.mkdir(publishDir, { recursive: true });
  await copyDir(distDir, publishDir);
  return publishDir;
}

async function copyDir(src, dst) {
  await fs.mkdir(dst, { recursive: true });
  const entries = await fs.readdir(src, { withFileTypes: true });
  for (const entry of entries) {
    const s = path.join(src, entry.name);
    const d = path.join(dst, entry.name);
    if (entry.isDirectory()) await copyDir(s, d);
    else await fs.copyFile(s, d);
  }
}

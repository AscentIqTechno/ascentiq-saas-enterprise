import { v2 as cloudinary } from 'cloudinary';
import { S3Client, PutObjectCommand, DeleteObjectCommand } from '@aws-sdk/client-s3';
import { randomUUID } from 'crypto';
import path from 'path';
import fs from 'fs/promises';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';
import { Tenant } from '../../models/core/Tenant.js';

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

async function resolveStorage(tenantId) {
  if (!tenantId) {
    return {
      provider: 'cloudinary',
      mode: 'platform',
      config: {
        cloudName: env.cloudinary.cloudName,
        apiKey: env.cloudinary.apiKey,
        apiSecret: env.cloudinary.apiSecret,
      },
      baseFolder: env.cloudinary.folder || 'ascentiq',
    };
  }

  const tenant = await Tenant.findById(tenantId).lean();
  const cfg = tenant?.integrations?.storage || { mode: 'platform', provider: 'cloudinary' };
  const provider = cfg.provider || 'cloudinary';

  if (cfg.mode === 'own') {
    const required = provider === 's3'
      ? ['cloudName', 'apiKey', 'apiSecret']
      : provider === 'cloudinary'
        ? ['cloudName', 'apiKey', 'apiSecret']
        : [];
    const missing = required.filter(k => !cfg[k]);
    if (missing.length) {
      const err = new Error(`Workspace ${provider} storage is not fully configured (missing: ${missing.join(', ')})`);
      err.code = 'STORAGE_NOT_CONFIGURED';
      throw err;
    }
    return {
      provider,
      mode: 'own',
      config: cfg,
      baseFolder: cfg.folder || `ascentiq/${tenant.slug}`,
    };
  }

  return {
    provider: 'cloudinary',
    mode: 'platform',
    config: {
      cloudName: env.cloudinary.cloudName,
      apiKey: env.cloudinary.apiKey,
      apiSecret: env.cloudinary.apiSecret,
    },
    baseFolder: env.cloudinary.folder || 'ascentiq',
  };
}

function applyCloudinaryConfig(cfg) {
  cloudinary.config({
    cloud_name: cfg.cloudName,
    api_key: cfg.apiKey,
    api_secret: cfg.apiSecret,
    secure: true,
  });
}

function getS3Client(cfg) {
  return new S3Client({
    region: process.env.AWS_REGION || 'us-east-1',
    credentials: {
      accessKeyId: cfg.apiKey,
      secretAccessKey: cfg.apiSecret,
    },
  });
}

export async function uploadBuffer(buffer, opts = {}) {
  const { tenantId = null, folder = 'misc', publicId = null, transformation = [], resourceType = 'image' } = opts;
  const storage = await resolveStorage(tenantId);

  switch (storage.provider) {
    case 'cloudinary':
      return uploadCloudinary(buffer, storage, { folder, publicId, transformation, resourceType });
    case 's3':
      return uploadS3(buffer, storage, { folder, publicId, resourceType });
    case 'local':
      return uploadLocal(buffer, storage, { folder, publicId });
    default:
      throw Object.assign(new Error(`Unsupported storage provider: ${storage.provider}`), { code: 'STORAGE_PROVIDER_UNSUPPORTED' });
  }
}

async function uploadCloudinary(buffer, storage, { folder, publicId, transformation, resourceType }) {
  applyCloudinaryConfig(storage.config);
  return new Promise((resolve, reject) => {
    const isRaw = resourceType === 'raw' || resourceType === 'auto';
    const uploadOpts = {
      folder: `${storage.baseFolder}/${folder}`,
      public_id: publicId || undefined,
      resource_type: resourceType,
    };
    if (!isRaw && transformation.length >= 0) {
      uploadOpts.transformation = [{ quality: 'auto', fetch_format: 'auto' }, ...transformation];
    }
    const stream = cloudinary.uploader.upload_stream(uploadOpts, (error, result) => {
      if (error) {
        logger.error('[cloudinary] upload failed:', error.message);
        return reject(error);
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

async function uploadS3(buffer, storage, { folder, publicId, resourceType }) {
  const cfg = storage.config;
  const bucket = cfg.cloudName;
  const client = getS3Client(cfg);

  const ext = resourceType === 'image' ? 'jpg' : 'bin';
  const key = `${storage.baseFolder}/${folder}/${publicId || randomUUID()}.${ext}`;

  await client.send(new PutObjectCommand({
    Bucket: bucket,
    Key: key,
    Body: buffer,
    ContentType: resourceType === 'image' ? 'image/jpeg' : 'application/octet-stream',
  }));

  const region = process.env.AWS_REGION || 'us-east-1';
  const url = `https://${bucket}.s3.${region}.amazonaws.com/${key}`;
  logger.info(`[s3] uploaded -> ${url}`);
  return { secure_url: url, public_id: key, url, provider: 's3' };
}

async function uploadLocal(buffer, storage, { folder, publicId }) {
  const cfg = storage.config;
  const baseDir = cfg.folder || path.join(process.cwd(), 'uploads');
  const dir = path.join(baseDir, folder);
  await fs.mkdir(dir, { recursive: true });
  const name = `${publicId || randomUUID()}.bin`;
  const full = path.join(dir, name);
  await fs.writeFile(full, buffer);
  const rel = `/uploads/${folder}/${name}`;
  logger.info(`[local] uploaded -> ${full}`);
  return { secure_url: rel, public_id: `${folder}/${name}`, url: rel, provider: 'local' };
}

export async function deleteAsset(publicId, { tenantId = null } = {}) {
  if (!publicId) return null;
  try {
    const storage = await resolveStorage(tenantId);
    switch (storage.provider) {
      case 'cloudinary': {
        applyCloudinaryConfig(storage.config);
        const result = await cloudinary.uploader.destroy(publicId);
        logger.info(`[cloudinary] deleted: ${publicId}`);
        return result;
      }
      case 's3': {
        const cfg = storage.config;
        const client = getS3Client(cfg);
        await client.send(new DeleteObjectCommand({ Bucket: cfg.cloudName, Key: publicId }));
        logger.info(`[s3] deleted: ${publicId}`);
        return { result: 'ok' };
      }
      case 'local': {
        const full = path.join(process.cwd(), publicId.replace(/^\/+/, ''));
        await fs.unlink(full).catch(() => {});
        return { result: 'ok' };
      }
      default:
        return null;
    }
  } catch (err) {
    logger.warn(`Delete failed for ${publicId}: ${err.message}`);
    return null;
  }
}

export function extractPublicId(url) {
  if (!url || typeof url !== 'string') return null;
  const match = url.match(/\/upload\/(?:v\d+\/)?(.+?)(?:\.\w+)?$/);
  return match ? match[1] : null;
}

export const cloudinaryService = {
  uploadBuffer,
  deleteAsset,
  extractPublicId,
  client: cloudinary,
};

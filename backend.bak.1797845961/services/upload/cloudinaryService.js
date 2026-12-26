import { v2 as cloudinary } from 'cloudinary';
import { env } from '../../config/env.js';
import { logger } from '../../config/logger.js';

cloudinary.config({
  cloud_name: env.cloudinary.cloudName,
  api_key: env.cloudinary.apiKey,
  api_secret: env.cloudinary.apiSecret,
  secure: true,
});

/**
 * Upload a buffer to Cloudinary.
 * folder: 'avatars' | 'tenant-logos' | 'products'
 */
export async function uploadBuffer(buffer, { folder = 'misc', publicId = null, transformation = [], resourceType = 'image' } = {}) {
  return new Promise((resolve, reject) => {
    const isRaw = resourceType === 'raw' || resourceType === 'auto';
    const opts = {
      folder: `${env.cloudinary.folder}/${folder}`,
      public_id: publicId || undefined,
      resource_type: resourceType,
    };
    if (!isRaw && transformation.length >= 0) {
      opts.transformation = [
        { quality: 'auto', fetch_format: 'auto' },
        ...transformation,
      ];
    }
    const stream = cloudinary.uploader.upload_stream(opts, (error, result) => {
      if (error) {
        logger.error('Cloudinary upload failed:', error.message);
        return reject(error);
      }
      resolve(result);
    });
    stream.end(buffer);
  });
}

/**
 * Delete an asset by public ID.
 */
export async function deleteAsset(publicId) {
  if (!publicId) return null;
  try {
    const result = await cloudinary.uploader.destroy(publicId);
    logger.info(`Deleted Cloudinary asset: ${publicId}`);
    return result;
  } catch (err) {
    logger.warn(`Cloudinary delete failed for ${publicId}:`, err.message);
    return null;
  }
}

/**
 * Extract public_id from a Cloudinary URL.
 */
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

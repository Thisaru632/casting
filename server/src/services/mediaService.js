import fs from 'fs/promises';
import path from 'path';
import crypto from 'crypto';
import { fileURLToPath } from 'url';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const EXT_BY_MIME = {
  'image/jpeg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
  'image/gif': '.gif',
  'video/mp4': '.mp4',
  'video/webm': '.webm',
  'video/quicktime': '.mov',
};

const uploadBufferToCloudinary = (buffer, options) => {
  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(options, (error, result) => {
      if (error) return reject(error);
      return resolve(result);
    });
    stream.end(buffer);
  });
};

export const uploadMedia = async (file, { folder = 'cast-hub/misc', resourceType = 'image' } = {}) => {
  if (!file || !file.buffer) {
    throw new ApiError(400, 'No file provided for upload');
  }

  if (isCloudinaryConfigured()) {
    try {
      const result = await uploadBufferToCloudinary(file.buffer, {
        folder,
        resource_type: resourceType,
      });

      return {
        url: result.secure_url,
        publicId: result.public_id,
        resourceType: result.resource_type || resourceType,
        duration: result.duration || 0,
      };
    } catch (error) {
      throw new ApiError(502, `Media upload to Cloudinary failed: ${error.message}`);
    }
  }

  if (env.isProduction) {
    throw new ApiError(
      500,
      'Cloudinary credentials are not configured on the server. Please set CLOUDINARY_* environment variables.'
    );
  }

  // Local development/test fallback when Cloudinary credentials are not yet configured
  const safeFolder = folder.replace(/[^a-zA-Z0-9/_-]/g, '');
  const ext = EXT_BY_MIME[file.mimetype] || path.extname(file.originalname || '') || '.bin';
  const filename = `${Date.now()}-${crypto.randomBytes(6).toString('hex')}${ext}`;
  const targetDir = path.join(LOCAL_UPLOADS_DIR, safeFolder);
  await fs.mkdir(targetDir, { recursive: true });
  await fs.writeFile(path.join(targetDir, filename), file.buffer);

  const relativePath = `${safeFolder}/${filename}`;
  return {
    url: `/uploads/${relativePath}`,
    publicId: `local:${relativePath}`,
    resourceType,
    duration: 0,
  };
};

export const deleteMedia = async (publicId, resourceType = 'image') => {
  if (!publicId) return;

  if (publicId.startsWith('local:')) {
    const relativePath = publicId.slice('local:'.length);
    const fullPath = path.join(LOCAL_UPLOADS_DIR, relativePath);
    try {
      await fs.unlink(fullPath);
    } catch {
      // File may already be deleted
    }
    return;
  }

  if (!isCloudinaryConfigured()) return;

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: resourceType });
  } catch (error) {
    if (env.nodeEnv !== 'test') {
      console.error(`Failed to delete Cloudinary asset (${publicId}):`, error.message);
    }
  }
};

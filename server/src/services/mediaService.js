import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import cloudinary, { isCloudinaryConfigured } from '../config/cloudinary.js';
import Media from '../models/Media.js';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../uploads');

const MAX_MONGO_DOC_BYTES = 15 * 1024 * 1024; // Keep safely below MongoDB 16MB BSON limit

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

  // Use Cloudinary when configured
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

  // Store directly in MongoDB Media collection when Cloudinary is not configured
  if (file.buffer.length > MAX_MONGO_DOC_BYTES) {
    throw new ApiError(
      400,
      'File exceeds 15 MB MongoDB storage limit. Please configure Cloudinary for larger videos.'
    );
  }

  const saved = await Media.create({
    data: file.buffer,
    contentType: file.mimetype,
    originalName: file.originalname || '',
    resourceType,
    size: file.buffer.length,
  });

  return {
    url: `/api/media/${saved._id}`,
    publicId: `mongo:${saved._id}`,
    resourceType,
    duration: 0,
  };
};

export const deleteMedia = async (publicId, resourceType = 'image') => {
  if (!publicId) return;

  if (publicId.startsWith('mongo:')) {
    const mediaId = publicId.slice('mongo:'.length);
    try {
      await Media.findByIdAndDelete(mediaId);
    } catch {
      // Ignore if already deleted
    }
    return;
  }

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

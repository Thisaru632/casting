import multer from 'multer';
import env from '../config/env.js';
import ApiError from '../utils/ApiError.js';

const ALLOWED_IMAGE_MIMES = ['image/jpeg', 'image/png', 'image/webp', 'image/gif'];
const ALLOWED_VIDEO_MIMES = ['video/mp4', 'video/webm', 'video/quicktime'];

const storage = multer.memoryStorage();

const createFilter = (allowedMimes, label) => (_req, file, cb) => {
  if (allowedMimes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(
      new ApiError(
        400,
        `Invalid ${label} format (${file.mimetype}). Allowed: ${allowedMimes.join(', ')}`
      )
    );
  }
};

export const uploadImage = multer({
  storage,
  limits: { fileSize: env.upload.maxImageSizeBytes, files: 1 },
  fileFilter: createFilter(ALLOWED_IMAGE_MIMES, 'image'),
});

export const uploadImages = multer({
  storage,
  limits: { fileSize: env.upload.maxImageSizeBytes, files: 6 },
  fileFilter: createFilter(ALLOWED_IMAGE_MIMES, 'image'),
});

export const uploadVideo = multer({
  storage,
  limits: { fileSize: env.upload.maxVideoSizeBytes, files: 1 },
  fileFilter: createFilter(ALLOWED_VIDEO_MIMES, 'video'),
});

export const uploadPostMedia = multer({
  storage,
  limits: { fileSize: env.upload.maxVideoSizeBytes, files: 6 },
  fileFilter: createFilter([...ALLOWED_IMAGE_MIMES, ...ALLOWED_VIDEO_MIMES], 'media'),
});

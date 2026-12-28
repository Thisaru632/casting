import { Router } from 'express';
import {
  getMyProfile,
  getProfileByIdOrUsername,
  updateMyProfile,
  updateProfilePicture,
  updateCoverImage,
  updateCompanyLogo,
  addPortfolioImages,
  removePortfolioImage,
  updateIntroVideo,
  removeIntroVideo,
} from '../controllers/profileController.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { uploadImage, uploadImages, uploadVideo } from '../middleware/upload.js';
import { updateProfileValidator } from '../validators/profileValidator.js';
import validateRequest from '../middleware/validate.js';
import { USER_TYPES, TALENT_USER_TYPES } from '../constants/enums.js';

const router = Router();

router.use(requireAuth);

router.get('/me', getMyProfile);
router.put('/me', updateProfileValidator, validateRequest, updateMyProfile);

router.put('/me/avatar', uploadImage.single('image'), updateProfilePicture);
router.put('/me/cover', uploadImage.single('image'), updateCoverImage);
router.put(
  '/me/company-logo',
  requireRoles(USER_TYPES.PRODUCTION_TEAM),
  uploadImage.single('image'),
  updateCompanyLogo
);

router.post(
  '/me/portfolio',
  requireRoles(...TALENT_USER_TYPES),
  uploadImages.array('images', 6),
  addPortfolioImages
);
router.delete(
  '/me/portfolio/:imageId',
  requireRoles(...TALENT_USER_TYPES),
  removePortfolioImage
);

router.put(
  '/me/intro-video',
  requireRoles(...TALENT_USER_TYPES),
  uploadVideo.single('video'),
  updateIntroVideo
);
router.delete(
  '/me/intro-video',
  requireRoles(...TALENT_USER_TYPES),
  removeIntroVideo
);

router.get('/:idOrUsername', getProfileByIdOrUsername);

export default router;

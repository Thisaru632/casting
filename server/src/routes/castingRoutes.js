import { Router } from 'express';
import {
  listCastings,
  getMyCastings,
  getCastingById,
  createCasting,
  updateCasting,
  updateCastingStatus,
  deleteCasting,
} from '../controllers/castingController.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { uploadImage } from '../middleware/upload.js';
import {
  createCastingValidator,
  updateCastingStatusValidator,
} from '../validators/castingValidator.js';
import validateRequest from '../middleware/validate.js';
import { USER_TYPES } from '../constants/enums.js';

const router = Router();

router.use(requireAuth);

router.get('/', listCastings);
router.get('/mine', requireRoles(USER_TYPES.PRODUCTION_TEAM), getMyCastings);
router.get('/:id', getCastingById);

router.post(
  '/',
  requireRoles(USER_TYPES.PRODUCTION_TEAM),
  uploadImage.single('image'),
  createCastingValidator,
  validateRequest,
  createCasting
);

router.put(
  '/:id',
  requireRoles(USER_TYPES.PRODUCTION_TEAM),
  uploadImage.single('image'),
  updateCasting
);

router.patch(
  '/:id/status',
  requireRoles(USER_TYPES.PRODUCTION_TEAM),
  updateCastingStatusValidator,
  validateRequest,
  updateCastingStatus
);

router.delete('/:id', requireRoles(USER_TYPES.PRODUCTION_TEAM), deleteCasting);

export default router;

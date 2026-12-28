import { Router } from 'express';
import {
  applyToCasting,
  getMyApplications,
  getCastingApplicants,
  updateApplicationStatus,
} from '../controllers/applicationController.js';
import { requireAuth, requireRoles } from '../middleware/auth.js';
import { updateApplicationStatusValidator } from '../validators/castingValidator.js';
import validateRequest from '../middleware/validate.js';
import { TALENT_USER_TYPES, USER_TYPES } from '../constants/enums.js';

const router = Router();

router.use(requireAuth);

router.get('/me', requireRoles(...TALENT_USER_TYPES), getMyApplications);
router.post('/:castingId', requireRoles(...TALENT_USER_TYPES), applyToCasting);

router.get(
  '/casting/:castingId',
  requireRoles(USER_TYPES.PRODUCTION_TEAM),
  getCastingApplicants
);
router.patch(
  '/:id/status',
  requireRoles(USER_TYPES.PRODUCTION_TEAM),
  updateApplicationStatusValidator,
  validateRequest,
  updateApplicationStatus
);

export default router;

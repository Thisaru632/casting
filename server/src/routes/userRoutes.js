import { Router } from 'express';
import { getSuggestedUsers, getUserSummary } from '../controllers/userController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/suggested', getSuggestedUsers);
router.get('/:id', getUserSummary);

export default router;

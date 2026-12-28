import { Router } from 'express';
import { toggleLike, getPostLikes } from '../controllers/likeController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.post('/:postId/toggle', toggleLike);
router.get('/:postId', getPostLikes);

export default router;

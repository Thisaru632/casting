import { Router } from 'express';
import {
  getComments,
  createComment,
  updateComment,
  deleteComment,
} from '../controllers/commentController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/:postId', getComments);
router.post('/:postId', createComment);
router.put('/:commentId', updateComment);
router.delete('/:commentId', deleteComment);

export default router;

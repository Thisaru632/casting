import { Router } from 'express';
import {
  getFeedPosts,
  getUserPosts,
  getSinglePost,
  createPost,
  updatePost,
  deletePost,
} from '../controllers/postController.js';
import { requireAuth } from '../middleware/auth.js';
import { uploadPostMedia } from '../middleware/upload.js';

const router = Router();

router.use(requireAuth);

router.get('/', getFeedPosts);
router.get('/user/:userId', getUserPosts);
router.get('/:id', getSinglePost);
router.post('/', uploadPostMedia.array('media', 6), createPost);
router.put('/:id', uploadPostMedia.array('media', 6), updatePost);
router.delete('/:id', deletePost);

export default router;

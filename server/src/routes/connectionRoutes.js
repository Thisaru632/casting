import { Router } from 'express';
import {
  getMyConnections,
  getPendingRequests,
  getSentRequests,
  getConnectionStatus,
  sendConnectionRequest,
  acceptConnectionRequest,
  rejectConnectionRequest,
  cancelConnectionRequest,
  removeConnection,
} from '../controllers/connectionController.js';
import { requireAuth } from '../middleware/auth.js';

const router = Router();

router.use(requireAuth);

router.get('/', getMyConnections);
router.get('/requests/pending', getPendingRequests);
router.get('/requests/sent', getSentRequests);
router.get('/status/:userId', getConnectionStatus);
router.post('/request/:userId', sendConnectionRequest);
router.patch('/:id/accept', acceptConnectionRequest);
router.patch('/:id/reject', rejectConnectionRequest);
router.delete('/:id/cancel', cancelConnectionRequest);
router.delete('/:id', removeConnection);

export default router;

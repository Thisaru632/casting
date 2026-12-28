import { Router } from 'express';
import {
  register,
  login,
  logout,
  getMe,
  forgotPassword,
  resetPassword,
} from '../controllers/authController.js';
import {
  registerValidator,
  loginValidator,
  forgotPasswordValidator,
  resetPasswordValidator,
} from '../validators/authValidator.js';
import validateRequest from '../middleware/validate.js';
import { requireAuth } from '../middleware/auth.js';
import { authRateLimiter, passwordResetLimiter } from '../middleware/rateLimiter.js';

const router = Router();

router.post('/register', authRateLimiter, registerValidator, validateRequest, register);
router.post('/login', authRateLimiter, loginValidator, validateRequest, login);
router.post('/logout', logout);
router.get('/me', requireAuth, getMe);
router.post(
  '/forgot-password',
  passwordResetLimiter,
  forgotPasswordValidator,
  validateRequest,
  forgotPassword
);
router.post(
  '/reset-password/:token',
  passwordResetLimiter,
  resetPasswordValidator,
  validateRequest,
  resetPassword
);

export default router;

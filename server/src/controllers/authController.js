import crypto from 'crypto';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { setAuthCookie, clearAuthCookie } from '../utils/token.js';
import { sendPasswordResetEmail } from '../services/emailService.js';
import env from '../config/env.js';

const generateUniqueUsername = async (fullName) => {
  const base =
    fullName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '.')
      .replace(/^\.+|\.+$/g, '')
      .slice(0, 24) || 'member';

  let candidate = base.length >= 3 ? base : `${base}user`;
  let exists = await Profile.exists({ username: candidate });

  let attempts = 0;
  while (exists && attempts < 10) {
    const suffix = Math.floor(100 + Math.random() * 9000);
    candidate = `${base.slice(0, 20)}${suffix}`;
    exists = await Profile.exists({ username: candidate });
    attempts += 1;
  }

  if (exists) {
    candidate = `member_${Date.now().toString(36)}`;
  }

  return candidate;
};

const formatAuthPayload = (user, profile) => ({
  user: {
    _id: user._id,
    fullName: user.fullName,
    email: user.email,
    userType: user.userType,
    createdAt: user.createdAt,
  },
  profile: profile
    ? {
        _id: profile._id,
        username: profile.username,
        profilePicture: profile.profilePicture,
        coverImage: profile.coverImage,
        location: profile.location,
        companyName: profile.companyName,
      }
    : null,
});

export const register = asyncHandler(async (req, res) => {
  const { fullName, email, password, userType } = req.body;

  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new ApiError(409, 'An account with this email address already exists');
  }

  const user = await User.create({
    fullName,
    email: email.toLowerCase(),
    password,
    userType,
  });

  const username = await generateUniqueUsername(fullName);
  const profile = await Profile.create({
    user: user._id,
    username,
    contactEmail: user.email,
  });

  setAuthCookie(res, user._id);

  return sendResponse(
    res,
    201,
    formatAuthPayload(user, profile),
    'Registration successful. Welcome to Cast Hub!'
  );
});

export const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
  if (!user) {
    throw new ApiError(401, 'Invalid email address or password');
  }

  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw new ApiError(401, 'Invalid email address or password');
  }

  const profile = await Profile.findOne({ user: user._id });
  setAuthCookie(res, user._id);

  return sendResponse(res, 200, formatAuthPayload(user, profile), 'Logged in successfully');
});

export const logout = asyncHandler(async (_req, res) => {
  clearAuthCookie(res);
  return sendResponse(res, 200, null, 'Logged out successfully');
});

export const getMe = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id });
  return sendResponse(res, 200, formatAuthPayload(req.user, profile), 'Session active');
});

export const forgotPassword = asyncHandler(async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email: email.toLowerCase() });

  // Always return a generic success response to prevent account enumeration
  if (!user) {
    return sendResponse(
      res,
      200,
      null,
      'If an account exists with that email, a password reset link has been sent.'
    );
  }

  const rawToken = user.createPasswordResetToken();
  await user.save({ validateBeforeSave: false });

  const resetUrl = `${env.clientUrl}/reset-password/${rawToken}`;
  const mailResult = await sendPasswordResetEmail({
    to: user.email,
    fullName: user.fullName,
    resetUrl,
  });

  const devPayload = !env.isProduction && !mailResult.delivered ? { resetToken: rawToken, resetUrl } : null;

  return sendResponse(
    res,
    200,
    devPayload,
    'If an account exists with that email, a password reset link has been sent.'
  );
});

export const resetPassword = asyncHandler(async (req, res) => {
  const { token } = req.params;
  const { password } = req.body;

  const hashedToken = crypto.createHash('sha256').update(token).digest('hex');

  const user = await User.findOne({
    resetPasswordToken: hashedToken,
    resetPasswordExpires: { $gt: new Date() },
  }).select('+password +resetPasswordToken +resetPasswordExpires');

  if (!user) {
    throw new ApiError(400, 'Password reset link is invalid or has expired');
  }

  user.password = password;
  user.resetPasswordToken = undefined;
  user.resetPasswordExpires = undefined;
  await user.save();

  clearAuthCookie(res);

  return sendResponse(res, 200, null, 'Password has been reset successfully. You can now log in.');
});

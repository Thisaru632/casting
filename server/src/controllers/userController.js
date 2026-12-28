import User from '../models/User.js';
import Profile from '../models/Profile.js';
import Connection from '../models/Connection.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { CONNECTION_STATUS } from '../constants/enums.js';

export const getSuggestedUsers = asyncHandler(async (req, res) => {
  const limit = Math.min(20, Math.max(1, Number(req.query.limit) || 6));

  const existingConnections = await Connection.find({
    status: { $in: [CONNECTION_STATUS.PENDING, CONNECTION_STATUS.ACCEPTED] },
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  }).select('requester recipient');

  const excludedIds = new Set([req.user._id.toString()]);
  for (const c of existingConnections) {
    excludedIds.add(c.requester.toString());
    excludedIds.add(c.recipient.toString());
  }

  const users = await User.find({ _id: { $nin: Array.from(excludedIds) } })
    .sort({ createdAt: -1 })
    .limit(limit)
    .select('fullName userType createdAt');

  const profiles = await Profile.find({ user: { $in: users.map((u) => u._id) } }).select(
    'user username profilePicture location bio companyName skills'
  );
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const results = users.map((u) => ({
    user: u,
    profile: profileMap.get(u._id.toString()) || null,
  }));

  return sendResponse(res, 200, results, 'Suggested users retrieved');
});

export const getUserSummary = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).select('fullName userType createdAt');
  if (!user) throw new ApiError(404, 'User not found');
  const profile = await Profile.findOne({ user: user._id }).select(
    'username profilePicture location bio companyName'
  );
  return sendResponse(res, 200, { user, profile }, 'User summary retrieved');
});

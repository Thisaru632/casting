import Notification from '../models/Notification.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';

export const getNotifications = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const [notifications, total, unreadCount] = await Promise.all([
    Notification.find({ recipient: req.user._id })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('sender', 'fullName userType'),
    Notification.countDocuments({ recipient: req.user._id }),
    Notification.countDocuments({ recipient: req.user._id, isRead: false }),
  ]);

  const senderIds = [...new Set(notifications.map((n) => n.sender?._id?.toString()).filter(Boolean))];
  const profiles = await Profile.find({ user: { $in: senderIds } }).select(
    'user username profilePicture'
  );
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const formatted = notifications.map((n) => {
    const obj = n.toObject();
    const prof = profileMap.get(obj.sender?._id?.toString());
    return {
      ...obj,
      senderProfile: prof
        ? { username: prof.username, profilePicture: prof.profilePicture }
        : null,
    };
  });

  return sendResponse(res, 200, formatted, 'Notifications retrieved', {
    page,
    limit,
    total,
    unreadCount,
    hasMore: page * limit < total,
  });
});

export const markAsRead = asyncHandler(async (req, res) => {
  const notification = await Notification.findById(req.params.id);
  if (!notification) {
    throw new ApiError(404, 'Notification not found');
  }
  if (notification.recipient.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only update your own notifications');
  }

  notification.isRead = true;
  await notification.save();

  return sendResponse(res, 200, notification, 'Notification marked as read');
});

export const markAllAsRead = asyncHandler(async (req, res) => {
  await Notification.updateMany(
    { recipient: req.user._id, isRead: false },
    { $set: { isRead: true } }
  );

  return sendResponse(res, 200, null, 'All notifications marked as read');
});

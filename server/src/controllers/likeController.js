import Post from '../models/Post.js';
import Like from '../models/Like.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { NOTIFICATION_TYPES } from '../constants/enums.js';

export const toggleLike = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const existing = await Like.findOne({ post: postId, user: req.user._id });

  if (existing) {
    await existing.deleteOne();
    const likesCount = await Like.countDocuments({ post: postId });
    post.likesCount = likesCount;
    await post.save();

    return sendResponse(res, 200, { liked: false, likesCount }, 'Post unliked');
  }

  await Like.create({ post: postId, user: req.user._id });
  const likesCount = await Like.countDocuments({ post: postId });
  post.likesCount = likesCount;
  await post.save();

  await createNotification({
    recipient: post.author,
    sender: req.user._id,
    type: NOTIFICATION_TYPES.POST_LIKE,
    message: `${req.user.fullName} liked your post.`,
    entityType: 'post',
    entityId: post._id,
  });

  return sendResponse(res, 200, { liked: true, likesCount }, 'Post liked');
});

export const getPostLikes = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const likes = await Like.find({ post: postId })
    .sort({ createdAt: -1 })
    .limit(50)
    .populate('user', 'fullName userType');

  const userIds = likes.map((l) => l.user?._id).filter(Boolean);
  const profiles = await Profile.find({ user: { $in: userIds } }).select(
    'user username profilePicture'
  );
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const formatted = likes
    .filter((l) => l.user)
    .map((l) => ({
      _id: l._id,
      user: l.user,
      profile: profileMap.get(l.user._id.toString()) || null,
      createdAt: l.createdAt,
    }));

  return sendResponse(res, 200, formatted, 'Likes retrieved');
});

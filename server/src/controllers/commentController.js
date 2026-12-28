import Post from '../models/Post.js';
import Comment from '../models/Comment.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { NOTIFICATION_TYPES } from '../constants/enums.js';

const enrichComments = async (comments) => {
  if (!comments.length) return [];
  const authorIds = [...new Set(comments.map((c) => c.author?._id?.toString()).filter(Boolean))];
  const profiles = await Profile.find({ user: { $in: authorIds } }).select(
    'user username profilePicture'
  );
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  return comments.map((c) => {
    const obj = c.toObject ? c.toObject() : c;
    const prof = profileMap.get(obj.author?._id?.toString());
    return {
      ...obj,
      authorProfile: prof
        ? { username: prof.username, profilePicture: prof.profilePicture }
        : null,
    };
  });
};

export const getComments = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(50, Math.max(1, Number(req.query.limit) || 20));

  const [comments, total] = await Promise.all([
    Comment.find({ post: postId })
      .sort({ createdAt: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'fullName userType'),
    Comment.countDocuments({ post: postId }),
  ]);

  const enriched = await enrichComments(comments);

  return sendResponse(res, 200, enriched, 'Comments retrieved', {
    page,
    limit,
    total,
    hasMore: page * limit < total,
  });
});

export const createComment = asyncHandler(async (req, res) => {
  const { postId } = req.params;
  const content = (req.body.content || '').trim();

  if (!content) {
    throw new ApiError(400, 'Comment content cannot be empty');
  }

  const post = await Post.findById(postId);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  const comment = await Comment.create({
    post: postId,
    author: req.user._id,
    content,
  });

  post.commentsCount = await Comment.countDocuments({ post: postId });
  await post.save();

  await createNotification({
    recipient: post.author,
    sender: req.user._id,
    type: NOTIFICATION_TYPES.POST_COMMENT,
    message: `${req.user.fullName} commented on your post.`,
    entityType: 'post',
    entityId: post._id,
  });

  const populated = await Comment.findById(comment._id).populate('author', 'fullName userType');
  const [enriched] = await enrichComments([populated]);

  return sendResponse(res, 201, enriched, 'Comment added');
});

export const updateComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const content = (req.body.content || '').trim();

  if (!content) {
    throw new ApiError(400, 'Comment content cannot be empty');
  }

  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, 'Comment not found');
  }

  if (comment.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own comments');
  }

  comment.content = content;
  comment.isEdited = true;
  await comment.save();

  const populated = await Comment.findById(comment._id).populate('author', 'fullName userType');
  const [enriched] = await enrichComments([populated]);

  return sendResponse(res, 200, enriched, 'Comment updated');
});

export const deleteComment = asyncHandler(async (req, res) => {
  const { commentId } = req.params;
  const comment = await Comment.findById(commentId);
  if (!comment) {
    throw new ApiError(404, 'Comment not found');
  }

  if (comment.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own comments');
  }

  const postId = comment.post;
  await comment.deleteOne();

  const commentsCount = await Comment.countDocuments({ post: postId });
  await Post.findByIdAndUpdate(postId, { commentsCount });

  return sendResponse(res, 200, { commentsCount }, 'Comment deleted');
});

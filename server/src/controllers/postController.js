import Post from '../models/Post.js';
import Like from '../models/Like.js';
import Comment from '../models/Comment.js';
import Profile from '../models/Profile.js';
import Connection from '../models/Connection.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadMedia, deleteMedia } from '../services/mediaService.js';
import { POST_TYPES, CONNECTION_STATUS } from '../constants/enums.js';

const enrichPosts = async (posts, currentUserId) => {
  if (!posts.length) return [];

  const authorIds = [...new Set(posts.map((p) => p.author?._id?.toString() || p.author?.toString()))];
  const postIds = posts.map((p) => p._id);

  const [profiles, userLikes] = await Promise.all([
    Profile.find({ user: { $in: authorIds } }).select(
      'user username profilePicture location companyName'
    ),
    Like.find({ post: { $in: postIds }, user: currentUserId }).select('post'),
  ]);

  const profileMap = new Map(profiles.map((pr) => [pr.user.toString(), pr]));
  const likedSet = new Set(userLikes.map((l) => l.post.toString()));

  return posts.map((post) => {
    const obj = post.toObject ? post.toObject() : post;
    const authorId = obj.author?._id?.toString() || obj.author?.toString();
    const prof = profileMap.get(authorId);
    return {
      ...obj,
      authorProfile: prof
        ? {
            username: prof.username,
            profilePicture: prof.profilePicture,
            location: prof.location,
            companyName: prof.companyName,
          }
        : null,
      isLikedByMe: likedSet.has(obj._id.toString()),
    };
  });
};

export const getFeedPosts = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 10));
  const filter = req.query.filter || 'all'; // all | connections | reels

  const query = {};

  if (filter === 'reels') {
    query.postType = POST_TYPES.VIDEO;
  } else if (filter === 'connections') {
    const accepted = await Connection.find({
      status: CONNECTION_STATUS.ACCEPTED,
      $or: [{ requester: req.user._id }, { recipient: req.user._id }],
    }).select('requester recipient');

    const connectedUserIds = accepted.map((c) =>
      c.requester.toString() === req.user._id.toString() ? c.recipient : c.requester
    );
    connectedUserIds.push(req.user._id);
    query.author = { $in: connectedUserIds };
  }

  const [posts, total] = await Promise.all([
    Post.find(query)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'fullName userType'),
    Post.countDocuments(query),
  ]);

  const enriched = await enrichPosts(posts, req.user._id);

  return sendResponse(res, 200, enriched, 'Feed retrieved', {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  });
});

export const getUserPosts = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 10));

  const [posts, total] = await Promise.all([
    Post.find({ author: userId })
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('author', 'fullName userType'),
    Post.countDocuments({ author: userId }),
  ]);

  const enriched = await enrichPosts(posts, req.user._id);

  return sendResponse(res, 200, enriched, 'User posts retrieved', {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  });
});

export const getSinglePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id).populate('author', 'fullName userType');
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }
  const [enriched] = await enrichPosts([post], req.user._id);
  return sendResponse(res, 200, enriched, 'Post retrieved');
});

export const createPost = asyncHandler(async (req, res) => {
  const content = (req.body.content || '').trim();
  const files = req.files || [];

  if (!content && !files.length) {
    throw new ApiError(400, 'Please add text, images, or a short video to create a post');
  }

  let postType = POST_TYPES.TEXT;
  const uploadedMedia = [];

  if (files.length) {
    const hasVideo = files.some((f) => f.mimetype.startsWith('video/'));
    const hasImage = files.some((f) => f.mimetype.startsWith('image/'));

    if (hasVideo && hasImage) {
      throw new ApiError(400, 'Please upload either images or a single video per post, not both');
    }
    if (hasVideo && files.length > 1) {
      throw new ApiError(400, 'Only one video reel can be uploaded per post');
    }

    postType = hasVideo ? POST_TYPES.VIDEO : POST_TYPES.IMAGE;

    const results = await Promise.all(
      files.map((file) =>
        uploadMedia(file, {
          folder: hasVideo ? 'cast-hub/reels' : 'cast-hub/posts',
          resourceType: hasVideo ? 'video' : 'image',
        })
      )
    );

    uploadedMedia.push(...results);
  }

  const post = await Post.create({
    author: req.user._id,
    postType,
    content,
    media: uploadedMedia,
  });

  const populated = await Post.findById(post._id).populate('author', 'fullName userType');
  const [enriched] = await enrichPosts([populated], req.user._id);

  return sendResponse(res, 201, enriched, 'Post published successfully');
});

export const updatePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  if (post.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own posts');
  }

  const content = req.body.content !== undefined ? String(req.body.content).trim() : post.content;
  const removeMediaIds = Array.isArray(req.body.removeMediaIds)
    ? req.body.removeMediaIds
    : req.body.removeMediaIds
    ? [req.body.removeMediaIds]
    : [];

  if (removeMediaIds.length) {
    for (const mediaId of removeMediaIds) {
      const item = post.media.id(mediaId);
      if (item) {
        await deleteMedia(item.publicId, item.resourceType);
        item.deleteOne();
      }
    }
  }

  const files = req.files || [];
  if (files.length) {
    const hasVideo = files.some((f) => f.mimetype.startsWith('video/'));
    if (hasVideo && (post.media.length > 0 || files.length > 1)) {
      throw new ApiError(400, 'A video post can only contain a single video');
    }
    const results = await Promise.all(
      files.map((file) =>
        uploadMedia(file, {
          folder: hasVideo ? 'cast-hub/reels' : 'cast-hub/posts',
          resourceType: hasVideo ? 'video' : 'image',
        })
      )
    );
    post.media.push(...results);
  }

  if (!content && post.media.length === 0) {
    throw new ApiError(400, 'Post cannot be empty');
  }

  post.content = content;
  post.postType =
    post.media.length === 0
      ? POST_TYPES.TEXT
      : post.media[0].resourceType === 'video'
      ? POST_TYPES.VIDEO
      : POST_TYPES.IMAGE;
  post.isEdited = true;

  await post.save();

  const populated = await Post.findById(post._id).populate('author', 'fullName userType');
  const [enriched] = await enrichPosts([populated], req.user._id);

  return sendResponse(res, 200, enriched, 'Post updated successfully');
});

export const deletePost = asyncHandler(async (req, res) => {
  const post = await Post.findById(req.params.id);
  if (!post) {
    throw new ApiError(404, 'Post not found');
  }

  if (post.author.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own posts');
  }

  // Delete associated media from Cloudinary/local storage
  if (post.media?.length) {
    await Promise.all(post.media.map((m) => deleteMedia(m.publicId, m.resourceType)));
  }

  await Promise.all([
    Like.deleteMany({ post: post._id }),
    Comment.deleteMany({ post: post._id }),
    post.deleteOne(),
  ]);

  return sendResponse(res, 200, null, 'Post deleted successfully');
});

import mongoose from 'mongoose';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadMedia, deleteMedia } from '../services/mediaService.js';
import { USER_TYPES } from '../constants/enums.js';

const normalizeStringArray = (val) => {
  if (Array.isArray(val)) {
    return val
      .map((item) => String(item).trim())
      .filter(Boolean)
      .slice(0, 30);
  }
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 30);
  }
  return undefined;
};

export const getMyProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id }).populate(
    'user',
    'fullName email userType createdAt'
  );
  if (!profile) {
    throw new ApiError(404, 'Profile not found');
  }
  return sendResponse(res, 200, profile, 'Profile retrieved');
});

export const getProfileByIdOrUsername = asyncHandler(async (req, res) => {
  const { idOrUsername } = req.params;
  let profile = null;

  if (mongoose.Types.ObjectId.isValid(idOrUsername)) {
    profile = await Profile.findOne({
      $or: [{ user: idOrUsername }, { _id: idOrUsername }],
    }).populate('user', 'fullName email userType createdAt');
  }

  if (!profile) {
    profile = await Profile.findOne({
      username: idOrUsername.toLowerCase(),
    }).populate('user', 'fullName email userType createdAt');
  }

  if (!profile) {
    throw new ApiError(404, 'User profile not found');
  }

  return sendResponse(res, 200, profile, 'Profile retrieved');
});

export const updateMyProfile = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) {
    throw new ApiError(404, 'Profile not found');
  }

  const {
    fullName,
    username,
    bio,
    location,
    contactPhone,
    contactEmail,
    socialLinks,
    gender,
    dateOfBirth,
    heightCm,
    skills,
    experience,
    languages,
    companyName,
    companyDescription,
  } = req.body;

  if (fullName !== undefined && fullName.trim()) {
    await User.findByIdAndUpdate(req.user._id, { fullName: fullName.trim() });
  }

  if (username !== undefined && username.trim().toLowerCase() !== profile.username) {
    const normalized = username.trim().toLowerCase();
    const taken = await Profile.exists({ username: normalized, _id: { $ne: profile._id } });
    if (taken) {
      throw new ApiError(409, 'This username is already taken');
    }
    profile.username = normalized;
  }

  if (bio !== undefined) profile.bio = bio;
  if (location !== undefined) profile.location = location;
  if (contactPhone !== undefined) profile.contactPhone = contactPhone;
  if (contactEmail !== undefined) profile.contactEmail = contactEmail;

  if (socialLinks && typeof socialLinks === 'object') {
    profile.socialLinks = {
      instagram: socialLinks.instagram ?? profile.socialLinks?.instagram ?? '',
      facebook: socialLinks.facebook ?? profile.socialLinks?.facebook ?? '',
      youtube: socialLinks.youtube ?? profile.socialLinks?.youtube ?? '',
      tiktok: socialLinks.tiktok ?? profile.socialLinks?.tiktok ?? '',
      linkedin: socialLinks.linkedin ?? profile.socialLinks?.linkedin ?? '',
      website: socialLinks.website ?? profile.socialLinks?.website ?? '',
    };
  }

  if (req.user.userType === USER_TYPES.PRODUCTION_TEAM) {
    if (companyName !== undefined) profile.companyName = companyName;
    if (companyDescription !== undefined) profile.companyDescription = companyDescription;
  } else {
    if (gender !== undefined) profile.gender = gender;
    if (dateOfBirth !== undefined) {
      profile.dateOfBirth = dateOfBirth ? new Date(dateOfBirth) : null;
    }
    if (heightCm !== undefined) {
      profile.heightCm = heightCm === '' || heightCm === null ? null : Number(heightCm);
    }
    const parsedSkills = normalizeStringArray(skills);
    if (parsedSkills !== undefined) profile.skills = parsedSkills;
    if (experience !== undefined) profile.experience = experience;
    const parsedLanguages = normalizeStringArray(languages);
    if (parsedLanguages !== undefined) profile.languages = parsedLanguages;
  }

  await profile.save();

  const updated = await Profile.findById(profile._id).populate(
    'user',
    'fullName email userType createdAt'
  );

  return sendResponse(res, 200, updated, 'Profile updated successfully');
});

export const updateProfilePicture = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an image file to upload');
  }

  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Profile not found');

  const uploaded = await uploadMedia(req.file, {
    folder: 'cast-hub/avatars',
    resourceType: 'image',
  });

  if (profile.profilePicture?.publicId) {
    await deleteMedia(profile.profilePicture.publicId, 'image');
  }

  profile.profilePicture = { url: uploaded.url, publicId: uploaded.publicId };
  await profile.save();

  return sendResponse(res, 200, profile.profilePicture, 'Profile picture updated');
});

export const updateCoverImage = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a cover image to upload');
  }

  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Profile not found');

  const uploaded = await uploadMedia(req.file, {
    folder: 'cast-hub/covers',
    resourceType: 'image',
  });

  if (profile.coverImage?.publicId) {
    await deleteMedia(profile.coverImage.publicId, 'image');
  }

  profile.coverImage = { url: uploaded.url, publicId: uploaded.publicId };
  await profile.save();

  return sendResponse(res, 200, profile.coverImage, 'Cover image updated');
});

export const updateCompanyLogo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select a company logo image to upload');
  }

  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Profile not found');

  const uploaded = await uploadMedia(req.file, {
    folder: 'cast-hub/logos',
    resourceType: 'image',
  });

  if (profile.companyLogo?.publicId) {
    await deleteMedia(profile.companyLogo.publicId, 'image');
  }

  profile.companyLogo = { url: uploaded.url, publicId: uploaded.publicId };
  await profile.save();

  return sendResponse(res, 200, profile.companyLogo, 'Company logo updated');
});

export const addPortfolioImages = asyncHandler(async (req, res) => {
  const files = req.files || [];
  if (!files.length) {
    throw new ApiError(400, 'Please select at least one portfolio image');
  }

  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Profile not found');

  if (profile.portfolioImages.length + files.length > 15) {
    throw new ApiError(400, 'You can store up to 15 portfolio images');
  }

  const caption = (req.body.caption || '').trim().slice(0, 200);
  const uploadedItems = await Promise.all(
    files.map((file) =>
      uploadMedia(file, { folder: 'cast-hub/portfolios', resourceType: 'image' })
    )
  );

  for (const item of uploadedItems) {
    profile.portfolioImages.push({
      url: item.url,
      publicId: item.publicId,
      caption,
    });
  }

  await profile.save();
  return sendResponse(res, 201, profile.portfolioImages, 'Portfolio images added');
});

export const removePortfolioImage = asyncHandler(async (req, res) => {
  const { imageId } = req.params;
  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Profile not found');

  const imageDoc = profile.portfolioImages.id(imageId);
  if (!imageDoc) {
    throw new ApiError(404, 'Portfolio image not found');
  }

  await deleteMedia(imageDoc.publicId, 'image');
  imageDoc.deleteOne();
  await profile.save();

  return sendResponse(res, 200, profile.portfolioImages, 'Portfolio image removed');
});

export const updateIntroVideo = asyncHandler(async (req, res) => {
  if (!req.file) {
    throw new ApiError(400, 'Please select an introduction video file');
  }

  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Profile not found');

  const uploaded = await uploadMedia(req.file, {
    folder: 'cast-hub/intro-videos',
    resourceType: 'video',
  });

  if (profile.introVideo?.publicId) {
    await deleteMedia(profile.introVideo.publicId, 'video');
  }

  profile.introVideo = {
    url: uploaded.url,
    publicId: uploaded.publicId,
    duration: uploaded.duration || 0,
  };
  await profile.save();

  return sendResponse(res, 200, profile.introVideo, 'Introduction video updated');
});

export const removeIntroVideo = asyncHandler(async (req, res) => {
  const profile = await Profile.findOne({ user: req.user._id });
  if (!profile) throw new ApiError(404, 'Profile not found');

  if (profile.introVideo?.publicId) {
    await deleteMedia(profile.introVideo.publicId, 'video');
  }

  profile.introVideo = { url: '', publicId: '', duration: 0 };
  await profile.save();

  return sendResponse(res, 200, profile.introVideo, 'Introduction video removed');
});

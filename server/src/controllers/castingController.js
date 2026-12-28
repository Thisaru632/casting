import CastingOpportunity from '../models/CastingOpportunity.js';
import CastingApplication from '../models/CastingApplication.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { uploadMedia, deleteMedia } from '../services/mediaService.js';
import { CASTING_STATUS } from '../constants/enums.js';

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const parseSkills = (val) => {
  if (Array.isArray(val)) return val.map((s) => String(s).trim()).filter(Boolean);
  if (typeof val === 'string') {
    return val
      .split(',')
      .map((s) => s.trim())
      .filter(Boolean);
  }
  return [];
};

export const listCastings = asyncHandler(async (req, res) => {
  const page = Math.max(1, Number(req.query.page) || 1);
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 12));
  const { q, location, talentType, gender, status } = req.query;

  const filter = {
    status: status === 'all' ? { $in: Object.values(CASTING_STATUS) } : status || CASTING_STATUS.PUBLISHED,
  };

  if (location && location.trim()) {
    filter.location = { $regex: escapeRegex(location.trim()), $options: 'i' };
  }
  if (talentType && ['actor_actress', 'model', 'both'].includes(talentType)) {
    filter.requiredTalentType =
      talentType === 'both' ? 'both' : { $in: [talentType, 'both'] };
  }
  if (gender && ['male', 'female', 'any'].includes(gender)) {
    filter.gender = gender === 'any' ? 'any' : { $in: [gender, 'any'] };
  }
  if (q && q.trim()) {
    const regex = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [
      { title: regex },
      { productionName: regex },
      { description: regex },
      { location: regex },
      { requiredSkills: regex },
    ];
  }

  const [castings, total] = await Promise.all([
    CastingOpportunity.find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .populate('createdBy', 'fullName userType'),
    CastingOpportunity.countDocuments(filter),
  ]);

  return sendResponse(res, 200, castings, 'Casting opportunities retrieved', {
    page,
    limit,
    total,
    totalPages: Math.ceil(total / limit),
    hasMore: page * limit < total,
  });
});

export const getMyCastings = asyncHandler(async (req, res) => {
  const castings = await CastingOpportunity.find({ createdBy: req.user._id }).sort({
    createdAt: -1,
  });
  return sendResponse(res, 200, castings, 'Your casting advertisements retrieved');
});

export const getCastingById = asyncHandler(async (req, res) => {
  const casting = await CastingOpportunity.findById(req.params.id).populate(
    'createdBy',
    'fullName userType'
  );
  if (!casting) {
    throw new ApiError(404, 'Casting opportunity not found');
  }

  const [creatorProfile, myApplication] = await Promise.all([
    Profile.findOne({ user: casting.createdBy._id }).select(
      'username profilePicture companyName companyLogo location'
    ),
    CastingApplication.findOne({ casting: casting._id, applicant: req.user._id }),
  ]);

  return sendResponse(
    res,
    200,
    {
      ...casting.toObject(),
      creatorProfile,
      hasApplied: Boolean(myApplication),
      myApplication: myApplication || null,
    },
    'Casting opportunity retrieved'
  );
});

export const createCasting = asyncHandler(async (req, res) => {
  const {
    title,
    productionName,
    description,
    requiredTalentType,
    gender,
    minAge,
    maxAge,
    heightRequirement,
    location,
    requiredSkills,
    experienceRequirements,
    applicationDeadline,
    contactInfo,
  } = req.body;

  let image = { url: '', publicId: '' };
  if (req.file) {
    const uploaded = await uploadMedia(req.file, {
      folder: 'cast-hub/casting',
      resourceType: 'image',
    });
    image = { url: uploaded.url, publicId: uploaded.publicId };
  }

  const casting = await CastingOpportunity.create({
    createdBy: req.user._id,
    title,
    productionName,
    description,
    requiredTalentType,
    gender: gender || 'any',
    minAge: minAge ? Number(minAge) : null,
    maxAge: maxAge ? Number(maxAge) : null,
    heightRequirement: heightRequirement || '',
    location,
    requiredSkills: parseSkills(requiredSkills),
    experienceRequirements: experienceRequirements || '',
    applicationDeadline: new Date(applicationDeadline),
    contactInfo,
    image,
    status: CASTING_STATUS.PUBLISHED,
  });

  return sendResponse(res, 201, casting, 'Casting advertisement created successfully');
});

export const updateCasting = asyncHandler(async (req, res) => {
  const casting = await CastingOpportunity.findById(req.params.id);
  if (!casting) {
    throw new ApiError(404, 'Casting opportunity not found');
  }

  if (casting.createdBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only edit your own casting advertisements');
  }

  const fields = [
    'title',
    'productionName',
    'description',
    'requiredTalentType',
    'gender',
    'heightRequirement',
    'location',
    'experienceRequirements',
    'contactInfo',
  ];

  for (const field of fields) {
    if (req.body[field] !== undefined) {
      casting[field] = req.body[field];
    }
  }

  if (req.body.minAge !== undefined) {
    casting.minAge = req.body.minAge === '' ? null : Number(req.body.minAge);
  }
  if (req.body.maxAge !== undefined) {
    casting.maxAge = req.body.maxAge === '' ? null : Number(req.body.maxAge);
  }
  if (req.body.requiredSkills !== undefined) {
    casting.requiredSkills = parseSkills(req.body.requiredSkills);
  }
  if (req.body.applicationDeadline !== undefined) {
    casting.applicationDeadline = new Date(req.body.applicationDeadline);
  }

  if (req.file) {
    const uploaded = await uploadMedia(req.file, {
      folder: 'cast-hub/casting',
      resourceType: 'image',
    });
    if (casting.image?.publicId) {
      await deleteMedia(casting.image.publicId, 'image');
    }
    casting.image = { url: uploaded.url, publicId: uploaded.publicId };
  }

  await casting.save();
  return sendResponse(res, 200, casting, 'Casting advertisement updated');
});

export const updateCastingStatus = asyncHandler(async (req, res) => {
  const casting = await CastingOpportunity.findById(req.params.id);
  if (!casting) {
    throw new ApiError(404, 'Casting opportunity not found');
  }

  if (casting.createdBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only update status for your own casting advertisements');
  }

  casting.status = req.body.status;
  await casting.save();

  return sendResponse(
    res,
    200,
    casting,
    `Casting advertisement ${casting.status === CASTING_STATUS.PUBLISHED ? 'published' : 'closed'}`
  );
});

export const deleteCasting = asyncHandler(async (req, res) => {
  const casting = await CastingOpportunity.findById(req.params.id);
  if (!casting) {
    throw new ApiError(404, 'Casting opportunity not found');
  }

  if (casting.createdBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'You can only delete your own casting advertisements');
  }

  if (casting.image?.publicId) {
    await deleteMedia(casting.image.publicId, 'image');
  }

  await Promise.all([
    CastingApplication.deleteMany({ casting: casting._id }),
    casting.deleteOne(),
  ]);

  return sendResponse(res, 200, null, 'Casting advertisement deleted');
});

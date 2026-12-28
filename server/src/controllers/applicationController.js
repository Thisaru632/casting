import CastingOpportunity from '../models/CastingOpportunity.js';
import CastingApplication from '../models/CastingApplication.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { CASTING_STATUS, NOTIFICATION_TYPES } from '../constants/enums.js';

const STATUS_LABELS = {
  pending: 'Pending',
  under_review: 'Under Review',
  shortlisted: 'Shortlisted',
  selected: 'Selected',
  rejected: 'Rejected',
};

export const applyToCasting = asyncHandler(async (req, res) => {
  const { castingId } = req.params;
  const coverNote = (req.body.coverNote || '').trim();

  const casting = await CastingOpportunity.findById(castingId);
  if (!casting) {
    throw new ApiError(404, 'Casting opportunity not found');
  }

  if (casting.status !== CASTING_STATUS.PUBLISHED) {
    throw new ApiError(400, 'This casting opportunity is closed for applications');
  }

  if (
    casting.requiredTalentType !== 'both' &&
    casting.requiredTalentType !== req.user.userType
  ) {
    throw new ApiError(
      403,
      `This casting opportunity is specifically for ${
        casting.requiredTalentType === 'actor_actress' ? 'Actors / Actresses' : 'Models'
      }`
    );
  }

  const existing = await CastingApplication.findOne({
    casting: castingId,
    applicant: req.user._id,
  });
  if (existing) {
    throw new ApiError(409, 'You have already applied for this casting opportunity');
  }

  const application = await CastingApplication.create({
    casting: castingId,
    applicant: req.user._id,
    coverNote,
  });

  casting.applicantsCount = await CastingApplication.countDocuments({ casting: castingId });
  await casting.save();

  return sendResponse(res, 201, application, 'Application submitted successfully');
});

export const getMyApplications = asyncHandler(async (req, res) => {
  const applications = await CastingApplication.find({ applicant: req.user._id })
    .sort({ createdAt: -1 })
    .populate({
      path: 'casting',
      select: 'title productionName location requiredTalentType applicationDeadline status',
    });

  return sendResponse(res, 200, applications, 'Your applications retrieved');
});

export const getCastingApplicants = asyncHandler(async (req, res) => {
  const { castingId } = req.params;
  const casting = await CastingOpportunity.findById(castingId);
  if (!casting) {
    throw new ApiError(404, 'Casting opportunity not found');
  }

  if (casting.createdBy.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the production team that owns this casting can view applicants');
  }

  const applications = await CastingApplication.find({ casting: castingId })
    .sort({ createdAt: -1 })
    .populate('applicant', 'fullName email userType');

  const applicantIds = applications.map((a) => a.applicant?._id).filter(Boolean);
  const profiles = await Profile.find({ user: { $in: applicantIds } }).select(
    'user username profilePicture location gender dateOfBirth heightCm skills languages experience'
  );
  const profileMap = new Map(profiles.map((p) => [p.user.toString(), p]));

  const formatted = applications
    .filter((a) => a.applicant)
    .map((a) => ({
      ...a.toObject(),
      applicantProfile: profileMap.get(a.applicant._id.toString()) || null,
    }));

  return sendResponse(res, 200, formatted, 'Applicants retrieved');
});

export const updateApplicationStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;

  const application = await CastingApplication.findById(id).populate('casting');
  if (!application || !application.casting) {
    throw new ApiError(404, 'Application not found');
  }

  if (application.casting.createdBy.toString() !== req.user._id.toString()) {
    throw new ApiError(
      403,
      'Only the production team that owns this casting advertisement can update application statuses'
    );
  }

  application.status = status;
  await application.save();

  await createNotification({
    recipient: application.applicant,
    sender: req.user._id,
    type: NOTIFICATION_TYPES.APPLICATION_STATUS,
    message: `Your application for "${application.casting.title}" is now ${STATUS_LABELS[status] || status}.`,
    entityType: 'casting',
    entityId: application.casting._id,
  });

  return sendResponse(res, 200, application, 'Application status updated');
});

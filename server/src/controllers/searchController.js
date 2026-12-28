import User from '../models/User.js';
import Profile from '../models/Profile.js';
import CastingOpportunity from '../models/CastingOpportunity.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { CASTING_STATUS, USER_TYPE_VALUES } from '../constants/enums.js';

const escapeRegex = (str = '') => str.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

export const globalSearch = asyncHandler(async (req, res) => {
  const q = (req.query.q || '').trim();
  const type = req.query.type || 'all'; // all | people | casting
  const userType = req.query.userType || '';
  const location = (req.query.location || '').trim();
  const skills = (req.query.skills || '').trim();
  const experience = (req.query.experience || '').trim();
  const limit = Math.min(30, Math.max(1, Number(req.query.limit) || 20));

  const response = { people: [], castings: [] };

  if (type === 'all' || type === 'people') {
    const userFilter = {};
    if (userType && USER_TYPE_VALUES.includes(userType)) {
      userFilter.userType = userType;
    }

    const matchingUsers = await User.find(userFilter).select('fullName userType createdAt');
    const userMap = new Map(matchingUsers.map((u) => [u._id.toString(), u]));
    const allowedUserIds = matchingUsers.map((u) => u._id);

    const profileFilter = { user: { $in: allowedUserIds } };

    if (location) {
      profileFilter.location = { $regex: escapeRegex(location), $options: 'i' };
    }
    if (skills) {
      const skillRegexes = skills
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean)
        .map((s) => new RegExp(escapeRegex(s), 'i'));
      if (skillRegexes.length) {
        profileFilter.skills = { $in: skillRegexes };
      }
    }
    if (experience) {
      profileFilter.experience = { $regex: escapeRegex(experience), $options: 'i' };
    }

    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      const nameMatchedIds = matchingUsers
        .filter((u) => regex.test(u.fullName))
        .map((u) => u._id);

      profileFilter.$or = [
        { user: { $in: nameMatchedIds } },
        { username: regex },
        { bio: regex },
        { location: regex },
        { companyName: regex },
        { skills: regex },
        { experience: regex },
      ];
    }

    const profiles = await Profile.find(profileFilter)
      .sort({ updatedAt: -1 })
      .limit(limit)
      .select('user username profilePicture location bio companyName skills experience');

    response.people = profiles
      .map((p) => ({
        user: userMap.get(p.user.toString()),
        profile: p,
      }))
      .filter((item) => Boolean(item.user));
  }

  if (type === 'all' || type === 'casting') {
    const castingFilter = { status: CASTING_STATUS.PUBLISHED };
    if (location) {
      castingFilter.location = { $regex: escapeRegex(location), $options: 'i' };
    }
    if (q) {
      const regex = new RegExp(escapeRegex(q), 'i');
      castingFilter.$or = [
        { title: regex },
        { productionName: regex },
        { description: regex },
        { location: regex },
        { requiredSkills: regex },
      ];
    }

    response.castings = await CastingOpportunity.find(castingFilter)
      .sort({ createdAt: -1 })
      .limit(limit)
      .populate('createdBy', 'fullName userType');
  }

  return sendResponse(res, 200, response, 'Search results retrieved');
});

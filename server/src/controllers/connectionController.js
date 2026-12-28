import Connection, { buildPairKey } from '../models/Connection.js';
import User from '../models/User.js';
import Profile from '../models/Profile.js';
import ApiError from '../utils/ApiError.js';
import { sendResponse } from '../utils/ApiResponse.js';
import asyncHandler from '../utils/asyncHandler.js';
import { createNotification } from '../services/notificationService.js';
import { CONNECTION_STATUS, NOTIFICATION_TYPES } from '../constants/enums.js';

const attachProfilesToUsers = async (users) => {
  const userIds = users.map((u) => u._id);
  const profiles = await Profile.find({ user: { $in: userIds } }).select(
    'user username profilePicture location bio companyName skills'
  );
  return new Map(profiles.map((p) => [p.user.toString(), p]));
};

export const getMyConnections = asyncHandler(async (req, res) => {
  const connections = await Connection.find({
    status: CONNECTION_STATUS.ACCEPTED,
    $or: [{ requester: req.user._id }, { recipient: req.user._id }],
  })
    .sort({ updatedAt: -1 })
    .populate('requester', 'fullName userType')
    .populate('recipient', 'fullName userType');

  const otherUsers = connections
    .map((c) =>
      c.requester._id.toString() === req.user._id.toString() ? c.recipient : c.requester
    )
    .filter(Boolean);

  const profileMap = await attachProfilesToUsers(otherUsers);

  const formatted = connections.map((c) => {
    const other =
      c.requester._id.toString() === req.user._id.toString() ? c.recipient : c.requester;
    return {
      _id: c._id,
      connectedAt: c.updatedAt,
      user: other,
      profile: profileMap.get(other._id.toString()) || null,
    };
  });

  return sendResponse(res, 200, formatted, 'Connections retrieved');
});

export const getPendingRequests = asyncHandler(async (req, res) => {
  const requests = await Connection.find({
    recipient: req.user._id,
    status: CONNECTION_STATUS.PENDING,
  })
    .sort({ createdAt: -1 })
    .populate('requester', 'fullName userType');

  const users = requests.map((r) => r.requester).filter(Boolean);
  const profileMap = await attachProfilesToUsers(users);

  const formatted = requests.map((r) => ({
    _id: r._id,
    createdAt: r.createdAt,
    user: r.requester,
    profile: profileMap.get(r.requester._id.toString()) || null,
  }));

  return sendResponse(res, 200, formatted, 'Pending requests retrieved');
});

export const getSentRequests = asyncHandler(async (req, res) => {
  const requests = await Connection.find({
    requester: req.user._id,
    status: CONNECTION_STATUS.PENDING,
  })
    .sort({ createdAt: -1 })
    .populate('recipient', 'fullName userType');

  const users = requests.map((r) => r.recipient).filter(Boolean);
  const profileMap = await attachProfilesToUsers(users);

  const formatted = requests.map((r) => ({
    _id: r._id,
    createdAt: r.createdAt,
    user: r.recipient,
    profile: profileMap.get(r.recipient._id.toString()) || null,
  }));

  return sendResponse(res, 200, formatted, 'Sent requests retrieved');
});

export const getConnectionStatus = asyncHandler(async (req, res) => {
  const { userId } = req.params;
  if (userId === req.user._id.toString()) {
    return sendResponse(res, 200, { status: 'self', connectionId: null }, 'Self');
  }

  const pairKey = buildPairKey(req.user._id, userId);
  const conn = await Connection.findOne({ pairKey });

  if (!conn || conn.status === CONNECTION_STATUS.REJECTED) {
    return sendResponse(res, 200, { status: 'none', connectionId: null }, 'No connection');
  }

  if (conn.status === CONNECTION_STATUS.ACCEPTED) {
    return sendResponse(res, 200, { status: 'connected', connectionId: conn._id }, 'Connected');
  }

  const status =
    conn.requester.toString() === req.user._id.toString()
      ? 'pending_sent'
      : 'pending_received';

  return sendResponse(res, 200, { status, connectionId: conn._id }, 'Pending');
});

export const sendConnectionRequest = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  if (userId === req.user._id.toString()) {
    throw new ApiError(400, 'You cannot send a connection request to yourself');
  }

  const targetUser = await User.findById(userId);
  if (!targetUser) {
    throw new ApiError(404, 'Target user not found');
  }

  const pairKey = buildPairKey(req.user._id, userId);
  const existing = await Connection.findOne({ pairKey });

  if (existing) {
    if (existing.status === CONNECTION_STATUS.ACCEPTED) {
      throw new ApiError(409, 'You are already connected with this user');
    }
    if (existing.status === CONNECTION_STATUS.PENDING) {
      if (existing.requester.toString() === req.user._id.toString()) {
        throw new ApiError(409, 'Connection request has already been sent');
      }
      throw new ApiError(
        409,
        'This user has already sent you a connection request. Please accept or reject it.'
      );
    }

    // Re-open previously rejected connection as a fresh pending request
    existing.requester = req.user._id;
    existing.recipient = targetUser._id;
    existing.status = CONNECTION_STATUS.PENDING;
    await existing.save();

    await createNotification({
      recipient: targetUser._id,
      sender: req.user._id,
      type: NOTIFICATION_TYPES.CONNECTION_REQUEST,
      message: `${req.user.fullName} sent you a connection request.`,
      entityType: 'profile',
      entityId: req.user._id,
    });

    return sendResponse(res, 201, existing, 'Connection request sent');
  }

  const connection = await Connection.create({
    requester: req.user._id,
    recipient: targetUser._id,
    status: CONNECTION_STATUS.PENDING,
    pairKey,
  });

  await createNotification({
    recipient: targetUser._id,
    sender: req.user._id,
    type: NOTIFICATION_TYPES.CONNECTION_REQUEST,
    message: `${req.user.fullName} sent you a connection request.`,
    entityType: 'profile',
    entityId: req.user._id,
  });

  return sendResponse(res, 201, connection, 'Connection request sent');
});

export const acceptConnectionRequest = asyncHandler(async (req, res) => {
  const connection = await Connection.findById(req.params.id);
  if (!connection) {
    throw new ApiError(404, 'Connection request not found');
  }

  if (connection.recipient.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the recipient can accept this connection request');
  }

  if (connection.status !== CONNECTION_STATUS.PENDING) {
    throw new ApiError(400, `Cannot accept a request with status "${connection.status}"`);
  }

  connection.status = CONNECTION_STATUS.ACCEPTED;
  await connection.save();

  await createNotification({
    recipient: connection.requester,
    sender: req.user._id,
    type: NOTIFICATION_TYPES.CONNECTION_ACCEPTED,
    message: `${req.user.fullName} accepted your connection request.`,
    entityType: 'profile',
    entityId: req.user._id,
  });

  return sendResponse(res, 200, connection, 'Connection request accepted');
});

export const rejectConnectionRequest = asyncHandler(async (req, res) => {
  const connection = await Connection.findById(req.params.id);
  if (!connection) {
    throw new ApiError(404, 'Connection request not found');
  }

  if (connection.recipient.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the recipient can reject this connection request');
  }

  if (connection.status !== CONNECTION_STATUS.PENDING) {
    throw new ApiError(400, `Cannot reject a request with status "${connection.status}"`);
  }

  connection.status = CONNECTION_STATUS.REJECTED;
  await connection.save();

  return sendResponse(res, 200, connection, 'Connection request rejected');
});

export const cancelConnectionRequest = asyncHandler(async (req, res) => {
  const connection = await Connection.findById(req.params.id);
  if (!connection) {
    throw new ApiError(404, 'Connection request not found');
  }

  if (connection.requester.toString() !== req.user._id.toString()) {
    throw new ApiError(403, 'Only the sender can cancel this connection request');
  }

  if (connection.status !== CONNECTION_STATUS.PENDING) {
    throw new ApiError(400, 'Only pending requests can be cancelled');
  }

  await connection.deleteOne();
  return sendResponse(res, 200, null, 'Connection request cancelled');
});

export const removeConnection = asyncHandler(async (req, res) => {
  const connection = await Connection.findById(req.params.id);
  if (!connection) {
    throw new ApiError(404, 'Connection not found');
  }

  const isParticipant =
    connection.requester.toString() === req.user._id.toString() ||
    connection.recipient.toString() === req.user._id.toString();

  if (!isParticipant) {
    throw new ApiError(403, 'You are not authorized to remove this connection');
  }

  await connection.deleteOne();
  return sendResponse(res, 200, null, 'Connection removed');
});

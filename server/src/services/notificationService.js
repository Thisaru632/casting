import Notification from '../models/Notification.js';

export const createNotification = async ({
  recipient,
  sender,
  type,
  message,
  entityType,
  entityId,
}) => {
  if (!recipient || !sender) return null;
  // Never notify a user about their own action
  if (recipient.toString() === sender.toString()) return null;

  try {
    return await Notification.create({
      recipient,
      sender,
      type,
      message,
      entityType,
      entityId,
    });
  } catch {
    return null;
  }
};

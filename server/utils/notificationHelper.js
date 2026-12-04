import Notification from '../models/Notification.js';

/**
 * Create a notification or refresh an existing identical notification
 * so repeated status updates / events never create duplicate rows.
 */
export async function upsertNotification({ userId, title, message, type = 'system', relatedUrl = '' }) {
  if (!userId || !title || !message) return null;

  const existing = await Notification.findOne({
    userId,
    title: title.trim(),
    message: message.trim(),
  });

  if (existing) {
    existing.type = type;
    existing.relatedUrl = relatedUrl;
    existing.readAt = null;
    existing.createdAt = new Date();
    await existing.save();
    return existing;
  }

  return Notification.create({
    userId,
    title: title.trim(),
    message: message.trim(),
    type,
    relatedUrl,
  });
}

import Notification from '../models/Notification.js';

export const getMyNotifications = async (req, res, next) => {
  try {
    const rawNotifications = await Notification.find({ userId: req.user._id })
      .sort({ createdAt: -1 })
      .limit(100);

    // Deduplicate identical notifications while deleting stale copies asynchronously
    const seen = new Set();
    const notifications = [];
    const duplicateIds = [];

    for (const item of rawNotifications) {
      const key = `${item.title}::${item.message}`;
      if (seen.has(key)) {
        duplicateIds.push(item._id);
      } else {
        seen.add(key);
        notifications.push(item);
      }
    }

    if (duplicateIds.length > 0) {
      Notification.deleteMany({ _id: { $in: duplicateIds } }).catch(() => {});
    }

    const trimmed = notifications.slice(0, 50);
    const unreadCount = notifications.filter((n) => !n.readAt).length;

    res.json({ notifications: trimmed, unreadCount });
  } catch (error) {
    next(error);
  }
};

export const markAsRead = async (req, res, next) => {
  try {
    const notification = await Notification.findOneAndUpdate(
      { _id: req.params.id, userId: req.user._id },
      { readAt: new Date() },
      { new: true }
    );

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    res.json({ notification });
  } catch (error) {
    next(error);
  }
};

export const markAllAsRead = async (req, res, next) => {
  try {
    await Notification.updateMany(
      { userId: req.user._id, readAt: null },
      { $set: { readAt: new Date() } }
    );

    res.json({ message: 'All notifications marked as read.' });
  } catch (error) {
    next(error);
  }
};

export const clearReadNotifications = async (req, res, next) => {
  try {
    const result = await Notification.deleteMany({
      userId: req.user._id,
      readAt: { $ne: null },
    });

    res.json({
      message: `Cleared ${result.deletedCount || 0} read notification(s).`,
      deletedCount: result.deletedCount || 0,
    });
  } catch (error) {
    next(error);
  }
};

export const deleteNotification = async (req, res, next) => {
  try {
    const deleted = await Notification.findOneAndDelete({
      _id: req.params.id,
      userId: req.user._id,
    });

    if (!deleted) {
      return res.status(404).json({ message: 'Notification not found.' });
    }

    res.json({ message: 'Notification removed.' });
  } catch (error) {
    next(error);
  }
};

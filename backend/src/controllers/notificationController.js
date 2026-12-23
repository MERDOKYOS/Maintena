import { db } from "../prisma/db.ts";

// Get notifications belonging to the logged-in user
export const getMyNotifications = async (req, res) => {
  try {
    const notifications = await db.orm.public.Notification.where({
      userId: req.user.id,
    }).all();

    const unreadCount = notifications.filter(
      (notification) => !notification.isRead,
    ).length;

    return res.status(200).json({
      count: notifications.length,
      unreadCount,
      notifications,
    });
  } catch (error) {
    console.error("Get notifications error:", error);

    return res.status(500).json({
      message: "Failed to retrieve notifications.",
    });
  }
};

// Mark one notification as read
export const markNotificationAsRead = async (req, res) => {
  try {
    const { id } = req.params;

    const notification = await db.orm.public.Notification.where({
      id,
      userId: req.user.id,
    }).first();

    if (!notification) {
      return res.status(404).json({
        message: "Notification not found.",
      });
    }

    if (notification.isRead) {
      return res.status(200).json({
        message: "Notification is already marked as read.",
        notification,
      });
    }

    const updatedNotification = await db.orm.public.Notification.where({
      id,
      userId: req.user.id,
    }).updateFirst({
      isRead: true,
    });

    return res.status(200).json({
      message: "Notification marked as read.",
      notification: updatedNotification,
    });
  } catch (error) {
    console.error("Mark notification as read error:", error);

    return res.status(500).json({
      message: "Failed to update notification.",
    });
  }
};

import { db } from "../prisma/db.ts";

const createNotification = async ({ userId, title, message, type }) => {
  try {
    const notification = await db.orm.public.Notification.create({
      userId,
      title,
      message,
      type,
    });

    return notification;
  } catch (error) {
    console.error("Create notification error:", error);
    return null;
  }
};

export default createNotification;

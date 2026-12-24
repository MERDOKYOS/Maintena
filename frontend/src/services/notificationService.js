import api from "./api";

// Get all notifications for the logged-in user
export const getNotifications = async () => {
  const response = await api.get("/notifications");
  return response.data;
};

// Mark a notification as read
export const markNotificationAsRead = async (id) => {
  const response = await api.patch(`/notifications/${id}/read`);
  return response.data;
};

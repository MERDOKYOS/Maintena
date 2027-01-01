import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

import { useAuth } from "./AuthContext";

import {
  getNotifications,
  markNotificationAsRead,
} from "../services/notificationService";

const NotificationContext = createContext(null);

export const NotificationProvider = ({ children }) => {
  const { user, loading } = useAuth();

  const [unreadCount, setUnreadCount] = useState(0);
  const syncUnreadCount = useCallback((count) => {
    setUnreadCount(Math.max(0, Number(count) || 0));
  }, []);

  // Fetch unread notification count
  const refreshUnreadCount = async () => {
    try {
      const data = await getNotifications();
      setUnreadCount(data.unreadCount || 0);
    } catch (error) {
      console.error("Failed to fetch unread count:", error);
    }
  };

  // Update count when user changes
  useEffect(() => {
    if (loading) return;

    if (!user) {
      setUnreadCount(0);
      return;
    }

    refreshUnreadCount();
  }, [user, loading]);

  // Mark notification as read
  const markAsRead = async (notificationId) => {
    await markNotificationAsRead(notificationId);

    setUnreadCount((previous) => Math.max(0, previous - 1));
  };

  return (
    <NotificationContext.Provider
      value={{
        unreadCount,
        refreshUnreadCount,
        syncUnreadCount,
        markAsRead,
      }}
    >
      {children}
    </NotificationContext.Provider>
  );
};

export const useNotifications = () => {
  return useContext(NotificationContext);
};

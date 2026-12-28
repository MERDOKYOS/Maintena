import { useEffect, useState } from "react";

import { getNotifications } from "../../services/notificationService";
import { useNotifications } from "../../context/NotificationContext";

const Notifications = () => {
  const { unreadCount, markAsRead, refreshUnreadCount } = useNotifications();

  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchNotifications = async () => {
    try {
      const data = await getNotifications();

      setNotifications(data.notifications || []);
      await refreshUnreadCount();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load notifications.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotifications();
  }, []);

  const handleMarkAsRead = async (id) => {
    try {
      setError("");

      await markAsRead(id);

      setNotifications((previous) =>
        previous.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification,
        ),
      );
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update notification.");

      await refreshUnreadCount();
    }
  };

  if (loading) return <p>Loading notifications...</p>;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Notifications</h1>
          <p>You have {unreadCount} unread notifications.</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      {notifications.length === 0 ? (
        <div className="empty-state">
          <h3>No notifications yet</h3>
          <p>Updates about your reports will appear here.</p>
        </div>
      ) : (
        <div className="notifications-list">
          {notifications.map((notification) => (
            <div
              className={`notification-card ${
                notification.isRead ? "read" : "unread"
              }`}
              key={notification.id}
            >
              <div className="notification-content">
                <h3>{notification.title}</h3>
                <p>{notification.message}</p>

                <small>
                  {new Date(notification.createdAt).toLocaleString()}
                </small>
              </div>

              {!notification.isRead && (
                <button
                  className="mark-read-button"
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  Mark as Read
                </button>
              )}

              {notification.isRead && <span className="read-label">Read</span>}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default Notifications;

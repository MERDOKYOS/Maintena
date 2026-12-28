import { useEffect, useState } from "react";
import { getNotifications } from "../../services/notificationService";
import { useNotifications } from "../../context/NotificationContext";

const AdminNotifications = () => {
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

  if (loading) {
    return <div className="dashboard-content">Loading notifications...</div>;
  }

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <h1>Notifications</h1>
          <p>Stay updated on Maintena activities.</p>
        </div>

        <div className="user-count">
          Unread: <strong>{unreadCount}</strong>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {notifications.length === 0 ? (
        <div className="empty-users">
          <h3>No notifications yet</h3>
          <p>New updates will appear here.</p>
        </div>
      ) : (
        <div className="notification-list">
          {notifications.map((notification) => (
            <div
              key={notification.id}
              className={`notification-card ${
                notification.isRead ? "read" : "unread"
              }`}
            >
              <div>
                <h3>{notification.title}</h3>
                <p>{notification.message}</p>

                <small>
                  {new Date(notification.createdAt).toLocaleString()}
                </small>
              </div>

              {!notification.isRead && (
                <button
                  className="user-action-button activate"
                  onClick={() => handleMarkAsRead(notification.id)}
                >
                  Mark as read
                </button>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminNotifications;

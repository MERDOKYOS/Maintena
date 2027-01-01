import { useEffect, useMemo, useState } from "react";
import { getNotifications } from "../../services/notificationService";
import { useNotifications } from "../../context/NotificationContext";
import "../../styles/admin-notifications.css";

const getErrorMessage = (error) =>
  error.response?.data?.message || error.message || "Failed to load notifications.";

const formatDateTime = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    dateStyle: "medium",
    timeStyle: "short",
  }).format(date);
};

const getNotificationTone = (type) => {
  if (type?.includes("REJECTED")) return "warning";
  if (
    type?.includes("APPROVED") ||
    type?.includes("RESOLVED") ||
    type?.includes("CLOSED")
  ) {
    return "success";
  }
  if (type?.includes("ASSIGNED") || type?.includes("STARTED")) return "teal";
  return "navy";
};

const NotificationIcon = ({ tone }) => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    {tone === "warning" ? (
      <>
        <path d="m12 3 9 16H3l9-16Z" />
        <path d="M12 9v4M12 16h.01" />
      </>
    ) : tone === "success" ? (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="m8.5 12 2.3 2.3 4.8-5" />
      </>
    ) : tone === "teal" ? (
      <>
        <path d="M5 19.5 7 14l7-7 3 3-7 7-5 2.5Z" />
        <path d="m12.5 8.5 3 3M15 6l2-2 3 3-2 2" />
      </>
    ) : (
      <>
        <path d="M5 4.5h14v15H5z" />
        <path d="M8 9h8M8 12.5h8M8 16h5" />
      </>
    )}
  </svg>
);

const AdminNotifications = () => {
  const {
    unreadCount,
    markAsRead,
    refreshUnreadCount,
    syncUnreadCount,
  } = useNotifications();
  const [notifications, setNotifications] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [markingId, setMarkingId] = useState("");
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [filter, setFilter] = useState("ALL");

  useEffect(() => {
    let active = true;

    getNotifications()
      .then((data) => {
        if (!active) return;
        setNotifications(data.notifications || []);
        syncUnreadCount(data.unreadCount);
      })
      .catch((requestError) => {
        if (active) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [syncUnreadCount]);

  const refreshNotifications = async () => {
    setRefreshing(true);
    setError("");
    setSuccess("");

    try {
      const data = await getNotifications();
      setNotifications(data.notifications || []);
      syncUnreadCount(data.unreadCount);
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setRefreshing(false);
    }
  };

  const notificationList = useMemo(
    () =>
      [...(notifications || [])].sort(
        (first, second) =>
          new Date(second.createdAt) - new Date(first.createdAt),
      ),
    [notifications],
  );
  const unreadInList = notificationList.filter(
    (notification) => !notification.isRead,
  ).length;
  const readInList = notificationList.length - unreadInList;
  const tabs = [
    { id: "ALL", label: "All", count: notificationList.length },
    { id: "UNREAD", label: "Unread", count: unreadInList },
    { id: "READ", label: "Read", count: readInList },
  ];
  const visibleNotifications = notificationList.filter((notification) => {
    if (filter === "UNREAD") return !notification.isRead;
    if (filter === "READ") return notification.isRead;
    return true;
  });

  const handleMarkAsRead = async (id) => {
    setMarkingId(id);
    setError("");
    setSuccess("");

    try {
      await markAsRead(id);
      setNotifications((current) =>
        current.map((notification) =>
          notification.id === id
            ? { ...notification, isRead: true }
            : notification,
        ),
      );
      setSuccess("Notification marked as read.");
    } catch (requestError) {
      setError(getErrorMessage(requestError));
      await refreshUnreadCount();
    } finally {
      setMarkingId("");
    }
  };

  if (loading) {
    return (
      <div className="admin-notifications-page" aria-busy="true" aria-live="polite">
        <div className="admin-notifications-skeleton-heading" />
        <div className="admin-notifications-skeleton-toolbar" />
        <div className="admin-notifications-skeleton-list">
          <div className="admin-notifications-skeleton-item" />
          <div className="admin-notifications-skeleton-item" />
          <div className="admin-notifications-skeleton-item" />
        </div>
        <p className="admin-notifications-loading">Loading notifications…</p>
      </div>
    );
  }

  return (
    <div className="admin-notifications-page" aria-busy={refreshing}>
      <header className="admin-notifications-header">
        <div className="admin-notifications-heading">
          <span className="admin-notifications-eyebrow">Campus updates</span>
          <h1>Notifications</h1>
          <p>Stay informed about reports and campus maintenance activity.</p>
        </div>
        <div className="admin-notifications-header-actions">
          <div className="admin-notifications-unread-count">
            <span aria-hidden="true" />
            <strong>{new Intl.NumberFormat().format(unreadCount)}</strong>
            <span>unread</span>
          </div>
          <button
            type="button"
            className="admin-notifications-refresh"
            onClick={refreshNotifications}
            disabled={refreshing}
          >
            <svg
              aria-hidden="true"
              className={refreshing ? "is-spinning" : ""}
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M20 7v5h-5M4 17v-5h5" />
              <path d="M5.6 9A7 7 0 0 1 18 6.5L20 12M4 12l2 5.5A7 7 0 0 0 18.4 15" />
            </svg>
            {refreshing ? "Refreshing" : "Refresh"}
          </button>
        </div>
      </header>

      {error && (
        <div className="admin-notifications-alert alert-error" role="alert">
          <span>{error}</span>
          <button
            type="button"
            onClick={refreshNotifications}
            disabled={refreshing}
          >
            Retry
          </button>
        </div>
      )}
      {success && (
        <div className="admin-notifications-alert alert-success" role="status">
          <span>{success}</span>
          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setSuccess("")}
          >
            ×
          </button>
        </div>
      )}

      {notifications !== null && (
        <section
          className="admin-notifications-workspace"
          aria-label="Your notifications"
        >
          <div
            className="admin-notifications-tabs"
            role="group"
            aria-label="Notification filters"
          >
            {tabs.map((tab) => (
              <button
                type="button"
                aria-pressed={filter === tab.id}
                className={filter === tab.id ? "is-selected" : ""}
                key={tab.id}
                onClick={() => setFilter(tab.id)}
              >
                {tab.label}
                <span>{new Intl.NumberFormat().format(tab.count)}</span>
              </button>
            ))}
          </div>

          {visibleNotifications.length > 0 ? (
            <div className="admin-notifications-list">
              {visibleNotifications.map((notification) => {
                const tone = getNotificationTone(notification.type);

                return (
                  <article
                    className={`admin-notification-item ${
                      notification.isRead ? "is-read" : "is-unread"
                    }`}
                    key={notification.id}
                  >
                    <span
                      className={`admin-notification-icon tone-${tone}`}
                      aria-hidden="true"
                    >
                      <NotificationIcon tone={tone} />
                    </span>
                    <div className="admin-notification-content">
                      <div className="admin-notification-title-row">
                        <h2>{notification.title}</h2>
                        {!notification.isRead && (
                          <span className="admin-notification-unread-label">
                            New
                          </span>
                        )}
                      </div>
                      <p>{notification.message}</p>
                      <time dateTime={notification.createdAt}>
                        {formatDateTime(notification.createdAt)}
                      </time>
                    </div>
                    <div className="admin-notification-action">
                      {notification.isRead ? (
                        <span className="admin-notification-read-label">
                          <span aria-hidden="true">✓</span> Read
                        </span>
                      ) : (
                        <button
                          type="button"
                          className="admin-notification-mark-read"
                          onClick={() => handleMarkAsRead(notification.id)}
                          disabled={Boolean(markingId)}
                        >
                          {markingId === notification.id
                            ? "Saving…"
                            : "Mark as read"}
                        </button>
                      )}
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="admin-notifications-empty">
              <span className="admin-notifications-empty-icon" aria-hidden="true">
                <NotificationIcon tone="navy" />
              </span>
              <h2>
                {filter === "UNREAD"
                  ? "You’re all caught up"
                  : filter === "READ"
                    ? "No read notifications"
                    : "No notifications yet"}
              </h2>
              <p>
                {filter === "UNREAD"
                  ? "New updates will appear here when they need your attention."
                  : filter === "READ"
                    ? "Notifications you have read will be listed here."
                    : "Updates about reports and campus activity will appear here."}
              </p>
            </div>
          )}
        </section>
      )}
    </div>
  );
};

export default AdminNotifications;

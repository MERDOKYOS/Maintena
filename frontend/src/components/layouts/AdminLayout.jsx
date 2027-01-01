import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useEffect, useState } from "react";
import { useNotifications } from "../../context/NotificationContext";
import "../../styles/dashboard.css";

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const { unreadCount } = useNotifications();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [showLogoutModal, setShowLogoutModal] = useState(false);

  useEffect(() => {
    if (!sidebarOpen) return undefined;

    const previousOverflow = document.body.style.overflow;
    const closeOnEscape = (event) => {
      if (event.key === "Escape") setSidebarOpen(false);
    };
    const closeOnDesktop = () => {
      if (window.innerWidth > 768) setSidebarOpen(false);
    };

    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("resize", closeOnDesktop);

    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("resize", closeOnDesktop);
    };
  }, [sidebarOpen]);

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navigation = [
    { name: "Overview", path: "/admin/dashboard" },
    { name: "Manage Reports", path: "/admin/reports" },
    { name: "Manage Users", path: "/admin/users" },
    { name: "Notifications", path: "/admin/notifications" },
  ];

  return (
    <div className="dashboard-layout">
      <button
        type="button"
        className={`mobile-menu-toggle${sidebarOpen ? " is-open" : ""}`}
        aria-label={sidebarOpen ? "Close navigation menu" : "Open navigation menu"}
        aria-expanded={sidebarOpen}
        aria-controls="main-sidebar"
        onClick={() => setSidebarOpen((open) => !open)}
      >
        <span className="mobile-menu-icon" aria-hidden="true" />
      </button>
      {sidebarOpen && (
        <button
          type="button"
          className="sidebar-backdrop"
          aria-label="Close navigation menu"
          onClick={() => setSidebarOpen(false)}
        />
      )}
      <aside
        id="main-sidebar"
        className={`sidebar${sidebarOpen ? " sidebar-open" : ""}`}
      >
        <h2 className="sidebar-logo">Maintena</h2>

        <NavLink
          to="/admin/profile"
          className="sidebar-user profile-link"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="user-avatar">
            {user?.fullName?.charAt(0).toUpperCase()}
          </div>

          <div>
            <h4>{user?.fullName}</h4>
          </div>
        </NavLink>

        <nav className="sidebar-nav">
          {navigation.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              onClick={() => setSidebarOpen(false)}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              <span>{item.name}</span>

              {item.name === "Notifications" && unreadCount > 0 && (
                <span className="notification-badge">{unreadCount}</span>
              )}
            </NavLink>
          ))}
        </nav>

        <button
          className="logout-button"
          onClick={() => {
            setSidebarOpen(false);
            setShowLogoutModal(true);
          }}
        >
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h3>Administrator Portal</h3>
            <p>Campus Facility Management System</p>
          </div>
        </header>

        <section className="dashboard-content">
          <Outlet />
        </section>
      </main>

      {showLogoutModal && (
        <div className="logout-modal-overlay">
          <div className="logout-modal">
            <h2>Confirm Logout</h2>
            <p>Are you sure you want to log out of Maintena?</p>

            <div className="logout-modal-actions">
              <button
                className="cancel-logout"
                onClick={() => setShowLogoutModal(false)}
              >
                Cancel
              </button>

              <button className="confirm-logout" onClick={handleLogout}>
                Logout
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminLayout;

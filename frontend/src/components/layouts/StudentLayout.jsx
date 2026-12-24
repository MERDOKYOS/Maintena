import "../../styles/dashboard.css";
import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { useState } from "react";

const StudentLayout = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = async () => {
    try {
      await logout();
      navigate("/login", { replace: true });
    } catch (error) {
      console.error("Logout failed:", error);
    }
  };

  const navigation = [
    { name: "Overview", path: "/student/dashboard" },
    { name: "My Reports", path: "/student/reports" },
    { name: "Submit Report", path: "/student/submit-report" },
    { name: "Notifications", path: "/student/notifications" },
    { name: "Profile", path: "/student/profile" },
  ];

  const [showLogoutModal, setShowLogoutModal] = useState(false);

  return (
    <div className="dashboard-layout">
      <aside className="sidebar">
        <h2 className="sidebar-logo">CampusFix</h2>
        <NavLink to="/student/profile" className="sidebar-user profile-link">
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
              end={item.path === "/student/dashboard"}
              className={({ isActive }) =>
                isActive ? "nav-link active" : "nav-link"
              }
            >
              {item.name}
            </NavLink>
          ))}
        </nav>

        <button
          className="logout-button"
          onClick={() => setShowLogoutModal(true)}
        >
          Logout
        </button>
      </aside>

      <main className="dashboard-main">
        <header className="dashboard-header">
          <div>
            <h3>Student Portal</h3>
            <p>University Facility Management</p>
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
            <p>Are you sure you want to log out of CampusFix?</p>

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

export default StudentLayout;

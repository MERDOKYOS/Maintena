import { useAuth } from "../../context/AuthContext";

const AdminProfile = () => {
  const { user } = useAuth();

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>View your administrator account information.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {user?.fullName?.charAt(0).toUpperCase()}
        </div>

        <h2>{user?.fullName}</h2>
        <p>Administrator</p>

        <div className="profile-details">
          <div>
            <strong>Full Name</strong>
            <span>{user?.fullName}</span>
          </div>

          <div>
            <strong>Email Address</strong>
            <span>{user?.email}</span>
          </div>

          <div>
            <strong>Phone Number</strong>
            <span>{user?.phone || "Not provided"}</span>
          </div>

          <div>
            <strong>Account Role</strong>
            <span>{user?.role}</span>
          </div>

          <div>
            <strong>Account Status</strong>
            <span>{user?.accountStatus || "ACTIVE"}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminProfile;

import { useAuth } from "../../context/AuthContext";

const Profile = () => {
  const { user } = useAuth();

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>My Profile</h1>
          <p>View your CampusFix account information.</p>
        </div>
      </div>

      <div className="profile-card">
        <div className="profile-avatar">
          {user?.fullName?.charAt(0).toUpperCase()}
        </div>

        <h2>{user?.fullName}</h2>
        <span className="profile-role">Student</span>

        <div className="profile-details">
          <div>
            <strong>Full Name</strong>
            <p>{user?.fullName}</p>
          </div>

          <div>
            <strong>Email Address</strong>
            <p>{user?.email}</p>
          </div>

          <div>
            <strong>Phone Number</strong>
            <p>{user?.phone || "Not provided"}</p>
          </div>

          <div>
            <strong>Account Role</strong>
            <p>{user?.role}</p>
          </div>

          <div>
            <strong>Account Status</strong>
            <p>{user?.accountStatus || "ACTIVE"}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Profile;

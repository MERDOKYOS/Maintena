import { useState } from "react";
import { useAuth } from "../../context/AuthContext";
import ChangePasswordForm from "./ChangePasswordForm";

const ProfileForm = () => {
  const { user, updateUserProfile } = useAuth();

  const [fullName, setFullName] = useState(user?.fullName || "");
  const [phone, setPhone] = useState(user?.phone || "");
  const [profilePhoto, setProfilePhoto] = useState(user?.profilePhoto || "");

  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const displayRole =
    user?.role === "ADMIN"
      ? "Administrator"
      : user?.role === "MAINTENANCE"
        ? "Maintenance"
        : "Student";

  const handlePhotoChange = (event) => {
    const file = event.target.files[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setError("Image size must not exceed 2MB.");
      return;
    }

    const reader = new FileReader();

    reader.onloadend = () => {
      setProfilePhoto(reader.result);
      setError("");
    };

    reader.readAsDataURL(file);
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    setSaving(true);
    setMessage("");
    setError("");

    try {
      await updateUserProfile({
        fullName,
        phone,
        profilePhoto,
      });

      setMessage("Profile updated successfully!");
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="profile-card">
      <div className="page-heading">
        <div>
          <h1>Edit Profile</h1>
          <p>Manage your personal account information.</p>
        </div>
      </div>

      <form className="profile-edit-form" onSubmit={handleSubmit}>
        <div className="profile-photo-section">
          <div className="profile-identity">
            <div className="profile-avatar">
              {profilePhoto ? (
                <img
                  src={profilePhoto}
                  alt=""
                  className="profile-photo-preview"
                />
              ) : (
                fullName.charAt(0).toUpperCase()
              )}
            </div>

            <div className="profile-identity-info">
              <h2>{fullName || "Your profile"}</h2>
              <span className="profile-role">{displayRole}</span>
            </div>
          </div>

          <div className="profile-photo-control">
            <label htmlFor="profilePhoto">Change Profile Photo</label>

            <input
              id="profilePhoto"
              className="profile-photo-input"
              type="file"
              accept="image/*"
              onChange={handlePhotoChange}
            />

            <small>Maximum image size: 2MB.</small>
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="fullName">Full Name</label>
          <input
            id="fullName"
            type="text"
            value={fullName}
            onChange={(event) => setFullName(event.target.value)}
            required
          />
        </div>

        <div className="form-group">
          <label htmlFor="email">Email Address</label>
          <input id="email" type="email" value={user?.email || ""} disabled />
        </div>

        <div className="form-group">
          <label htmlFor="phone">Phone Number</label>
          <input
            id="phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
          />
        </div>

        {message && <p className="success-message">{message}</p>}

        {error && <p className="error-message">{error}</p>}

        <button type="submit" className="primary-button" disabled={saving}>
          {saving ? "Saving..." : "Save Changes"}
        </button>
      </form>
      <ChangePasswordForm />
    </div>
  );
};

export default ProfileForm;

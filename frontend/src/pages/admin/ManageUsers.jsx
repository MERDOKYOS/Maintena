import { useEffect, useState } from "react";
import {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
} from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");
  const { user: currentUser } = useAuth();

  // Fetch users from the backend
  const fetchUsers = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await getAllUsers();
      setUsers(data.users || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load users.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Change user role
  const handleRoleChange = async (userId, newRole) => {
    try {
      setActionLoading(userId);
      setError("");

      await updateUserRole(userId, newRole);
      await fetchUsers();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update user role.");
    } finally {
      setActionLoading("");
    }
  };

  // Activate or deactivate account
  const handleStatusChange = async (user) => {
    const newStatus = user.accountStatus === "ACTIVE" ? "INACTIVE" : "ACTIVE";

    const confirmed = window.confirm(
      `Are you sure you want to ${
        newStatus === "ACTIVE" ? "activate" : "deactivate"
      } ${user.fullName}'s account?`,
    );

    if (!confirmed) return;

    try {
      setActionLoading(user.id);
      setError("");

      await updateUserStatus(user.id, newStatus);
      await fetchUsers();
    } catch (err) {
      setError(
        err.response?.data?.message || "Failed to update account status.",
      );
    } finally {
      setActionLoading("");
    }
  };

  // Filter users by role
  const filteredUsers =
    roleFilter === "ALL"
      ? users
      : users.filter((user) => user.role === roleFilter);

  if (loading) {
    return <div className="dashboard-content">Loading users...</div>;
  }

  return (
    <div className="dashboard-content">
      <div className="page-heading">
        <div>
          <h1>Manage Users</h1>
          <p>View and manage CampusFix user accounts.</p>
        </div>

        <div className="user-count">
          Total Users: <strong>{users.length}</strong>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="users-toolbar">
        <div>
          <label htmlFor="roleFilter">Filter by role</label>

          <select
            id="roleFilter"
            value={roleFilter}
            onChange={(e) => setRoleFilter(e.target.value)}
          >
            <option value="ALL">All Users</option>
            <option value="STUDENT">Students</option>
            <option value="MAINTENANCE">Maintenance Staff</option>
            <option value="ADMIN">Administrators</option>
          </select>
        </div>
      </div>

      <div className="users-table-container">
        <table className="users-table">
          <thead>
            <tr>
              <th>User</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Role</th>
              <th>Account Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="empty-users">
                  No users found.
                </td>
              </tr>
            ) : (
              filteredUsers.map((user) => (
                <tr key={user.id}>
                  <td>
                    <strong>{user.fullName}</strong>
                  </td>

                  <td>{user.email}</td>

                  <td>{user.phone || "Not provided"}</td>

                  <td>
                    <select
                      value={user.role}
                      disabled={
                        actionLoading === user.id || currentUser?.id === user.id
                      }
                      onChange={(e) =>
                        handleRoleChange(user.id, e.target.value)
                      }
                    >
                      <option value="STUDENT">Student</option>
                      <option value="MAINTENANCE">Maintenance</option>
                      <option value="ADMIN">Admin</option>
                    </select>
                  </td>

                  <td>
                    <span
                      className={`user-status ${
                        user.accountStatus === "ACTIVE" ? "active" : "inactive"
                      }`}
                    >
                      {user.accountStatus}
                    </span>
                  </td>

                  <td>
                    <button
                      className={`user-action-button ${
                        user.accountStatus === "ACTIVE"
                          ? "deactivate"
                          : "activate"
                      }`}
                      disabled={
                        actionLoading === user.id || currentUser?.id === user.id
                      }
                      onClick={() => handleStatusChange(user)}
                    >
                      {actionLoading === user.id
                        ? "Updating..."
                        : user.accountStatus === "ACTIVE"
                          ? "Deactivate"
                          : "Activate"}
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageUsers;

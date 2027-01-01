import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  getAllUsers,
  updateUserRole,
  updateUserStatus,
} from "../../services/adminService";
import { useAuth } from "../../context/AuthContext";
import "../../styles/admin-users.css";

const USER_ROLES = ["STUDENT", "ADMIN", "MAINTENANCE"];

const formatLabel = (value) =>
  value
    ? String(value)
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    : "—";

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const getErrorMessage = (error, fallback) =>
  error.response?.data?.message || error.message || fallback;

const getInitials = (name) =>
  name
    ?.trim()
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part.charAt(0).toUpperCase())
    .join("") || "?";

const ManageUsers = () => {
  const [users, setUsers] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("ALL");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [actionLoading, setActionLoading] = useState("");
  const [confirmation, setConfirmation] = useState(null);
  const [confirmationError, setConfirmationError] = useState("");
  const { user: currentUser } = useAuth();
  const mountedRef = useRef(false);
  const dialogRef = useRef(null);

  const refreshUsers = useCallback(async () => {
    setRefreshing(true);
    setError("");
    setSuccess("");

    try {
      const data = await getAllUsers();
      if (mountedRef.current) setUsers(data.users || []);
    } catch (requestError) {
      if (mountedRef.current) {
        setError(getErrorMessage(requestError, "Failed to load users."));
      }
    } finally {
      if (mountedRef.current) setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    getAllUsers()
      .then((data) => {
        if (mountedRef.current) setUsers(data.users || []);
      })
      .catch((requestError) => {
        if (mountedRef.current) {
          setError(getErrorMessage(requestError, "Failed to load users."));
        }
      })
      .finally(() => {
        if (mountedRef.current) setLoading(false);
      });

    return () => {
      mountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (confirmation && !dialog.open) dialog.showModal();
    else if (!confirmation && dialog.open) dialog.close();
  }, [confirmation]);

  const userList = useMemo(() => users || [], [users]);
  const stats = [
    { label: "Total users", value: userList.length, tone: "navy" },
    {
      label: "Students",
      value: userList.filter((user) => user.role === "STUDENT").length,
      tone: "blue",
    },
    {
      label: "Administrators",
      value: userList.filter((user) => user.role === "ADMIN").length,
      tone: "teal",
    },
    {
      label: "Maintenance staff",
      value: userList.filter((user) => user.role === "MAINTENANCE").length,
      tone: "amber",
    },
    {
      label: "Active users",
      value: userList.filter((user) => user.accountStatus === "ACTIVE").length,
      tone: "green",
    },
    {
      label: "Inactive users",
      value: userList.filter((user) => user.accountStatus === "INACTIVE").length,
      tone: "muted",
    },
  ];

  const filteredUsers = useMemo(() => {
    const query = search.trim().toLowerCase();

    return userList.filter((user) => {
      const matchesSearch =
        !query ||
        `${user.fullName || ""} ${user.email || ""}`.toLowerCase().includes(query);
      const matchesRole = roleFilter === "ALL" || user.role === roleFilter;
      const matchesStatus =
        statusFilter === "ALL" || user.accountStatus === statusFilter;

      return matchesSearch && matchesRole && matchesStatus;
    });
  }, [roleFilter, search, statusFilter, userList]);

  const filtersApplied =
    Boolean(search) || roleFilter !== "ALL" || statusFilter !== "ALL";

  const openConfirmation = (action) => {
    setConfirmationError("");
    setConfirmation(action);
  };

  const closeConfirmation = () => {
    if (!actionLoading) {
      setConfirmationError("");
      setConfirmation(null);
    }
  };

  const confirmUserAction = async () => {
    if (!confirmation) return;

    const { user, type } = confirmation;
    setActionLoading(user.id);
    setConfirmationError("");

    try {
      const result =
        type === "role"
          ? await updateUserRole(user.id, confirmation.newRole)
          : await updateUserStatus(user.id, confirmation.newStatus);

      if (!result.user) {
        throw new Error("The updated account was not returned. Refresh the user list.");
      }

      setUsers((current) =>
        current.map((item) => (item.id === result.user.id ? result.user : item)),
      );
      setSuccess(result.message || "User account updated.");
      setConfirmation(null);
    } catch (requestError) {
      setConfirmationError(
        getErrorMessage(requestError, "The account could not be updated."),
      );
    } finally {
      setActionLoading("");
    }
  };

  const clearFilters = () => {
    setSearch("");
    setRoleFilter("ALL");
    setStatusFilter("ALL");
  };

  if (loading) {
    return (
      <div className="admin-users-page" aria-busy="true" aria-live="polite">
        <div className="admin-users-skeleton-heading" />
        <div className="admin-users-skeleton-stats">
          {stats.map((item) => (
            <div className="admin-users-skeleton-stat" key={item.label} />
          ))}
        </div>
        <div className="admin-users-skeleton-table" />
        <p className="admin-users-loading">Loading user accounts…</p>
      </div>
    );
  }

  const activeConfirmation = confirmation?.type === "status";
  const confirmationIsDanger =
    activeConfirmation && confirmation?.newStatus === "INACTIVE";

  return (
    <div className="admin-users-page" aria-busy={refreshing}>
      <header className="admin-users-header">
        <div className="admin-users-heading">
          <span className="admin-users-eyebrow">Administration</span>
          <h1>Manage Users</h1>
          <p>Manage campus accounts, roles, and access status.</p>
        </div>
        <button
          type="button"
          className="admin-users-refresh"
          onClick={refreshUsers}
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
      </header>

      {error && (
        <div className="admin-users-alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={refreshUsers} disabled={refreshing}>
            Retry
          </button>
        </div>
      )}
      {success && (
        <div className="admin-users-alert alert-success" role="status">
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

      {users !== null && (
        <>
          <section className="admin-users-stats" aria-label="User statistics">
            {stats.map((item) => (
              <article className="admin-users-stat-card" key={item.label}>
                <span className={`admin-users-stat-mark tone-${item.tone}`} />
                <div>
                  <p>{item.label}</p>
                  <strong>{new Intl.NumberFormat().format(item.value)}</strong>
                </div>
              </article>
            ))}
          </section>

          <section className="admin-users-workspace" aria-label="User accounts">
            <div className="admin-users-toolbar">
              <label className="admin-users-search">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.2 4.2" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search name or email"
                  aria-label="Search users by name or email"
                />
              </label>

              <label className="admin-users-filter">
                <span className="admin-users-filter-label">Role</span>
                <select
                  value={roleFilter}
                  onChange={(event) => setRoleFilter(event.target.value)}
                  aria-label="Filter users by role"
                >
                  <option value="ALL">All roles</option>
                  {USER_ROLES.map((role) => (
                    <option value={role} key={role}>
                      {formatLabel(role)}
                    </option>
                  ))}
                </select>
              </label>

              <label className="admin-users-filter">
                <span className="admin-users-filter-label">Account status</span>
                <select
                  value={statusFilter}
                  onChange={(event) => setStatusFilter(event.target.value)}
                  aria-label="Filter users by account status"
                >
                  <option value="ALL">All statuses</option>
                  <option value="ACTIVE">Active</option>
                  <option value="INACTIVE">Inactive</option>
                </select>
              </label>
            </div>

            <div className="admin-users-results">
              <p>
                Showing <strong>{filteredUsers.length}</strong> of {userList.length}{" "}
                users
              </p>
              {filtersApplied && (
                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>

            {filteredUsers.length > 0 ? (
              <div className="admin-users-table-wrap">
                <table className="admin-users-table">
                  <thead>
                    <tr>
                      <th scope="col">User</th>
                      <th scope="col">Email</th>
                      <th scope="col">Phone</th>
                      <th scope="col">Role</th>
                      <th scope="col">Status</th>
                      <th scope="col">Registered</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredUsers.map((user) => {
                      const isSelf = currentUser?.id === user.id;
                      const isActive = user.accountStatus === "ACTIVE";

                      return (
                        <tr key={user.id}>
                          <td data-label="User">
                            <div className="admin-users-person">
                              <span className={`admin-users-avatar role-${(user.role || "").toLowerCase()}`}>
                                {getInitials(user.fullName)}
                              </span>
                              <strong title={user.fullName}>
                                {user.fullName || "Unnamed user"}
                              </strong>
                            </div>
                          </td>
                          <td data-label="Email">
                            <span className="admin-users-email" title={user.email}>
                              {user.email}
                            </span>
                          </td>
                          <td data-label="Phone">{user.phone || "Not provided"}</td>
                          <td data-label="Role">
                            <div className="admin-users-role-cell">
                              <span className={`admin-users-role-badge role-${(user.role || "").toLowerCase()}`}>
                                {formatLabel(user.role)}
                              </span>
                              <label className="admin-users-role-select">
                                <span className="sr-only">
                                  Change role for {user.fullName}
                                </span>
                                <select
                                  value={user.role}
                                  disabled={isSelf || actionLoading === user.id}
                                  onChange={(event) =>
                                    openConfirmation({
                                      type: "role",
                                      user,
                                      newRole: event.target.value,
                                    })
                                  }
                                >
                                  {USER_ROLES.map((role) => (
                                    <option value={role} key={role}>
                                      {formatLabel(role)}
                                    </option>
                                  ))}
                                </select>
                              </label>
                            </div>
                          </td>
                          <td data-label="Account status">
                            <span
                              className={`admin-users-status ${
                                isActive ? "is-active" : "is-inactive"
                              }`}
                            >
                              <span aria-hidden="true" />
                              {formatLabel(user.accountStatus)}
                            </span>
                          </td>
                          <td data-label="Registered">
                            <time dateTime={user.createdAt}>
                              {formatDate(user.createdAt)}
                            </time>
                          </td>
                          <td data-label="Actions">
                            <button
                              type="button"
                              className={`admin-users-action ${
                                isActive ? "action-deactivate" : "action-activate"
                              }`}
                              disabled={isSelf || actionLoading === user.id}
                              title={
                                isSelf
                                  ? "You cannot change your own account status"
                                  : undefined
                              }
                              onClick={() =>
                                openConfirmation({
                                  type: "status",
                                  user,
                                  newStatus: isActive ? "INACTIVE" : "ACTIVE",
                                })
                              }
                            >
                              {isActive ? "Deactivate" : "Activate"}
                            </button>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="admin-users-empty">
                <span className="admin-users-empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <circle cx="9" cy="8" r="3" />
                    <path d="M3.5 19c.4-3 2.2-4.5 5.5-4.5 1.7 0 3 .4 3.9 1.2M16 11.5a2.5 2.5 0 1 0 0-5M15 15c3.1 0 4.8 1.3 5.3 4" />
                  </svg>
                </span>
                <h2>{filtersApplied ? "No matching users" : "No user accounts"}</h2>
                <p>
                  {filtersApplied
                    ? "Try another search or adjust the role and status filters."
                    : "User accounts will appear here when they are created."}
                </p>
                {filtersApplied && (
                  <button type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </section>
        </>
      )}

      <dialog
        ref={dialogRef}
        className="admin-users-dialog"
        aria-labelledby="admin-users-dialog-title"
        onClose={() => {
          setConfirmation(null);
          setConfirmationError("");
        }}
        onCancel={(event) => {
          if (actionLoading) event.preventDefault();
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeConfirmation();
        }}
      >
        {confirmation && (
          <div className="admin-users-confirmation">
            <span
              className={`admin-users-confirm-icon ${
                confirmationIsDanger ? "is-danger" : "is-neutral"
              }`}
              aria-hidden="true"
            >
              {confirmationIsDanger ? "!" : "?"}
            </span>
            <h2 id="admin-users-dialog-title">
              {activeConfirmation
                ? confirmation.newStatus === "INACTIVE"
                  ? "Deactivate account?"
                  : "Activate account?"
                : "Change user role?"}
            </h2>
            <p>
              {activeConfirmation
                ? confirmation.newStatus === "INACTIVE"
                  ? `${confirmation.user.fullName} will no longer be able to sign in.`
                  : `${confirmation.user.fullName} will be able to sign in again.`
                : `Change ${confirmation.user.fullName}'s role from ${formatLabel(
                    confirmation.user.role,
                  )} to ${formatLabel(confirmation.newRole)}?`}
            </p>
            {confirmationError && (
              <div className="admin-users-alert alert-error" role="alert">
                {confirmationError}
              </div>
            )}
            <div className="admin-users-confirm-actions">
              <button
                type="button"
                className="confirm-cancel"
                onClick={closeConfirmation}
                disabled={Boolean(actionLoading)}
              >
                Cancel
              </button>
              <button
                type="button"
                className={`confirm-submit ${
                  confirmationIsDanger ? "is-danger" : ""
                }`}
                onClick={confirmUserAction}
                disabled={Boolean(actionLoading)}
              >
                {actionLoading
                  ? "Updating…"
                  : activeConfirmation
                    ? confirmation.newStatus === "INACTIVE"
                      ? "Deactivate"
                      : "Activate"
                    : "Change role"}
              </button>
            </div>
          </div>
        )}
      </dialog>
    </div>
  );
};

export default ManageUsers;

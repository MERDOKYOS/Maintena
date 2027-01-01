import api from "./api";

// Get all reports
export const getAllReports = async () => {
  const response = await api.get("/reports");
  return response.data;
};

// Approve or reject a report
export const reviewReport = async (id, status, priority) => {
  const response = await api.patch(`/reports/${id}/review`, {
    status,
    ...(priority ? { priority } : {}),
  });
  return response.data;
};
// Get maintenance staff
export const getMaintenanceStaff = async () => {
  const response = await api.get("/users?role=MAINTENANCE");
  return response.data;
};

// Assign a report to maintenance staff
export const assignReport = async (reportId, assignedToId) => {
  const response = await api.patch(`/reports/${reportId}/assign`, {
    assignedToId,
  });
  return response.data;
};
// Add to src/services/adminService.js

// Get all users
export const getAllUsers = async () => {
  const response = await api.get("/users");
  return response.data;
};

// Change a user's role
export const updateUserRole = async (userId, role) => {
  const response = await api.patch(`/users/${userId}/role`, { role });
  return response.data;
};

// Activate or deactivate a user's account
export const updateUserStatus = async (userId, accountStatus) => {
  const response = await api.patch(`/users/${userId}/status`, {
    accountStatus,
  });
  return response.data;
};

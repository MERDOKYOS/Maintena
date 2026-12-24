import api from "./api";

// Get tasks assigned to the logged-in maintenance staff
export const getMyTasks = async () => {
  const response = await api.get("/reports/my-tasks");
  return response.data;
};

// Update task status
export const updateTaskStatus = async (reportId, status) => {
  const response = await api.patch(`/reports/${reportId}/task-status`, {
    status,
  });

  return response.data;
};

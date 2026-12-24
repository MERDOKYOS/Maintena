import api from "./api";

export const getMyReports = async () => {
  const response = await api.get("/reports/my-reports");
  return response.data;
};

export const getReportById = async (id) => {
  const response = await api.get(`/reports/${id}`);
  return response.data;
};

export const createReport = async (reportData) => {
  const response = await api.post("/reports", reportData);
  return response.data;
};

export const confirmReport = async (id, decision) => {
  const response = await api.patch(`/reports/${id}/confirm`, { decision });
  return response.data;
};

import api from "./api";

// Register a new student
export const registerUser = async (userData) => {
  const response = await api.post("/auth/register", userData);
  return response.data;
};

// Login an existing user
export const loginUser = async (credentials) => {
  const response = await api.post("/auth/login", credentials);
  return response.data;
};

// Logout the currently logged-in user
export const logoutUser = async () => {
  const response = await api.post("/auth/logout");
  return response.data;
};

// Get the currently logged-in user's information
export const getCurrentUser = async () => {
  const response = await api.get("/auth/me");
  return response.data;
};

import api from "./api";

export const changePassword = async (passwordData) => {
  const response = await api.patch("/users/change-password", passwordData);

  return response.data;
};

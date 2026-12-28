import api from "./api";

export const getMyProfile = async () => {
  const response = await api.get("/users/profile");
  return response.data;
};

export const updateMyProfile = async (profileData) => {
  const response = await api.patch("/users/profile", profileData);
  return response.data;
};

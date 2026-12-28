import { createContext, useContext, useEffect, useState } from "react";

import { loginUser, logoutUser, getCurrentUser } from "../services/authService";

import { updateMyProfile } from "../services/profileService";

// 1. Create authentication context
const AuthContext = createContext(null);

// 2. Create authentication provider
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  // 3. Check whether a user is already logged in
  useEffect(() => {
    const checkAuth = async () => {
      try {
        const data = await getCurrentUser();
        setUser(data.user);
      } catch (error) {
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    checkAuth();
  }, []);

  // 4. Login function
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    setUser(data.user);

    return data;
  };

  // 5. Logout function
  const logout = async () => {
    await logoutUser();
    setUser(null);
  };

  // 6. Update profile function
  const updateUserProfile = async (profileData) => {
    const data = await updateMyProfile(profileData);

    setUser(data.user);

    return data;
  };

  // 7. Provide authentication data and functions
  return (
    <AuthContext.Provider
      value={{
        user,
        loading,
        login,
        logout,
        setUser,
        updateUserProfile,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

// 8. Custom authentication hook
export const useAuth = () => {
  return useContext(AuthContext);
};

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useRef,
  useState,
} from "react";

import { loginUser, logoutUser, getCurrentUser } from "../services/authService";

import { updateMyProfile } from "../services/profileService";

// 1. Create authentication context
const AuthContext = createContext(null);

const isInvalidSession = (error) =>
  [401, 403, 404].includes(error.response?.status);

const getSessionError = (error) =>
  error.response?.data?.message ||
  "Unable to verify your session. Check your connection and try again.";

// 2. Create authentication provider
export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState("");
  const authRequestId = useRef(0);

  // 3. Check whether a user is already logged in
  useEffect(() => {
    let active = true;
    const requestId = ++authRequestId.current;

    getCurrentUser()
      .then((data) => {
        if (!active || authRequestId.current !== requestId) return;
        setAuthError("");
        setUser(data.user);
      })
      .catch((error) => {
        if (!active || authRequestId.current !== requestId) return;

        if (isInvalidSession(error)) {
          setUser(null);
          setAuthError("");
        } else {
          setAuthError(getSessionError(error));
        }
      })
      .finally(() => {
        if (active && authRequestId.current === requestId) {
          setLoading(false);
        }
      });

    return () => {
      active = false;
      if (authRequestId.current === requestId) authRequestId.current += 1;
    };
  }, []);

  const retryAuth = useCallback(async () => {
    const requestId = ++authRequestId.current;
    setLoading(true);
    setAuthError("");

    try {
      const data = await getCurrentUser();
      if (authRequestId.current !== requestId) return;
      setUser(data.user);
    } catch (error) {
      if (authRequestId.current !== requestId) return;

      if (isInvalidSession(error)) {
        setUser(null);
      } else {
        setAuthError(getSessionError(error));
      }
    } finally {
      if (authRequestId.current === requestId) setLoading(false);
    }
  }, []);

  // 4. Login function
  const login = async (credentials) => {
    const data = await loginUser(credentials);

    authRequestId.current += 1;
    setAuthError("");
    setUser(data.user);
    setLoading(false);

    return data;
  };

  // 5. Logout function
  const logout = async () => {
    await logoutUser();
    authRequestId.current += 1;
    setAuthError("");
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
        authError,
        retryAuth,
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

import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const ProtectedRoute = ({ allowedRoles }) => {
  const { user, loading, authError, retryAuth } = useAuth();

  // Wait until authentication checking finishes
  if (loading) {
    return <p role="status">Checking your session...</p>;
  }

  if (authError) {
    return (
      <main className="session-restore-state">
        <section className="session-restore-card" role="alert">
          <h1>Unable to verify your session</h1>
          <p>{authError}</p>
          <button type="button" onClick={retryAuth}>
            Retry
          </button>
        </section>
      </main>
    );
  }

  // Redirect users who are not logged in
  if (!user) {
    return <Navigate to="/login" replace />;
  }

  // Check whether the user's role is allowed
  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return <Navigate to="/unauthorized" replace />;
  }

  // Allow access
  return <Outlet />;
};

export default ProtectedRoute;

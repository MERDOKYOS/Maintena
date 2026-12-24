import { Routes, Route, Navigate } from "react-router-dom";
import ProtectedRoute from "./routes/ProtectedRoutes";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import Unauthorized from "./pages/Unauthorized";
import SubmitReport from "./pages/student/SubmitReport";
import AdminDashboard from "./pages/admin/AdminDashboard";
import MaintenanceDashboard from "./pages/maintenance/MaintenanceDashboard";
import StudentLayout from "./components/layouts/StudentLayout";
import StudentOverview from "./pages/student/StudentOverview";
import MyReports from "./pages/student/MyReports";
import ReportDetails from "./pages/student/ReportDetails";
import Notifications from "./pages/student/Notifications";
import Profile from "./pages/student/Profile";

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />
      <Route path="/unauthorized" element={<Unauthorized />} />

      {/* Student routes */}
      <Route element={<ProtectedRoute allowedRoles={["STUDENT"]} />}>
        <Route path="/student" element={<StudentLayout />}>
          <Route path="dashboard" element={<StudentOverview />} />
          <Route path="reports" element={<MyReports />} />
          <Route path="submit-report" element={<SubmitReport />} />
          <Route path="reports/:id" element={<ReportDetails />} />
          <Route path="notifications" element={<Notifications />} />
          <Route path="profile" element={<Profile />} />
        </Route>
      </Route>

      {/* Admin routes */}
      <Route element={<ProtectedRoute allowedRoles={["ADMIN"]} />}>
        <Route path="/admin/dashboard" element={<AdminDashboard />} />
      </Route>

      {/* Maintenance routes */}
      <Route element={<ProtectedRoute allowedRoles={["MAINTENANCE"]} />}>
        <Route
          path="/maintenance/dashboard"
          element={<MaintenanceDashboard />}
        />
      </Route>

      {/* Default route */}
      <Route path="/" element={<Navigate to="/login" replace />} />

      {/* Unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;

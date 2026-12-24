import { useEffect, useState } from "react";
import { getMyTasks } from "../../services/maintenanceService";
import "../../styles/dashboard.css";

const MaintenanceDashboard = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchTasks = async () => {
      try {
        const data = await getMyTasks();
        setTasks(data.tasks || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load tasks.");
      } finally {
        setLoading(false);
      }
    };

    fetchTasks();
  }, []);

  const total = tasks.length;
  const assigned = tasks.filter((task) =>
    ["ASSIGNED", "REOPENED"].includes(task.status),
  ).length;
  const inProgress = tasks.filter(
    (task) => task.status === "IN_PROGRESS",
  ).length;
  const resolved = tasks.filter((task) => task.status === "RESOLVED").length;

  if (loading) return <div className="dashboard-content">Loading...</div>;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Maintenance Dashboard</h1>
          <p>Manage and track your assigned maintenance tasks.</p>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      <div className="stats-grid">
        <div className="stat-card">
          <h3>Total Tasks</h3>
          <strong>{total}</strong>
        </div>

        <div className="stat-card">
          <h3>Assigned</h3>
          <strong>{assigned}</strong>
        </div>

        <div className="stat-card">
          <h3>In Progress</h3>
          <strong>{inProgress}</strong>
        </div>

        <div className="stat-card">
          <h3>Resolved</h3>
          <strong>{resolved}</strong>
        </div>
      </div>

      <div className="section-heading">
        <h2>Recent Tasks</h2>
      </div>

      {tasks.length === 0 ? (
        <div className="empty-users">
          <h3>No tasks assigned yet</h3>
          <p>Tasks assigned by the administrator will appear here.</p>
        </div>
      ) : (
        <div className="admin-report-list">
          {tasks.slice(0, 5).map((task) => (
            <div className="admin-report-card" key={task.id}>
              <h3>{task.title}</h3>
              <p>{task.description}</p>
              <p>
                <strong>Building:</strong> {task.building}
              </p>
              <p>
                <strong>Location:</strong> {task.location}
              </p>
              <p>
                <strong>Priority:</strong> {task.priority}
              </p>
              <p>
                <strong>Status:</strong> {task.status}
              </p>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MaintenanceDashboard;

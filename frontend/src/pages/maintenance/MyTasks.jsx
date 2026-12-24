import { useEffect, useState } from "react";
import {
  getMyTasks,
  updateTaskStatus,
} from "../../services/maintenanceService";

const MyTasks = () => {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState("");

  const fetchTasks = async () => {
    try {
      setError("");
      const data = await getMyTasks();
      setTasks(data.tasks || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load assigned tasks.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchTasks();
  }, []);

  const handleStatusUpdate = async (taskId, status) => {
    try {
      setActionLoading(taskId);
      setError("");

      await updateTaskStatus(taskId, status);

      await fetchTasks();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update task status.");
    } finally {
      setActionLoading("");
    }
  };

  if (loading) {
    return <p>Loading tasks...</p>;
  }

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>My Tasks</h1>
          <p>View and manage your assigned maintenance tasks.</p>
        </div>

        <div className="user-count">
          Total Tasks: <strong>{tasks.length}</strong>
        </div>
      </div>

      {error && <div className="error-message">{error}</div>}

      {tasks.length === 0 ? (
        <div className="empty-state">
          <h3>No tasks assigned yet</h3>
          <p>
            When the administrator assigns maintenance tasks to you, they will
            appear here.
          </p>
        </div>
      ) : (
        <div className="reports-list">
          {tasks.map((task) => (
            <div className="report-card" key={task.id}>
              <div>
                <h3>{task.title}</h3>

                <p>{task.description}</p>

                <p>
                  <strong>Category:</strong> {task.category}
                </p>

                <p>
                  <strong>Building:</strong> {task.building}
                </p>

                <p>
                  <strong>Location:</strong> {task.location}
                </p>

                <p>
                  <strong>Priority:</strong> {task.priority}
                </p>

                <small>
                  Assigned: {new Date(task.updatedAt).toLocaleDateString()}
                </small>
              </div>

              <div className="report-meta">
                <span className={`status-badge ${task.status.toLowerCase()}`}>
                  {task.status.replace("_", " ")}
                </span>

                {["ASSIGNED", "REOPENED"].includes(task.status) && (
                  <button
                    className="primary-button"
                    disabled={actionLoading === task.id}
                    onClick={() => handleStatusUpdate(task.id, "IN_PROGRESS")}
                  >
                    {actionLoading === task.id ? "Updating..." : "Start Task"}
                  </button>
                )}

                {task.status === "IN_PROGRESS" && (
                  <button
                    className="user-action-button activate"
                    disabled={actionLoading === task.id}
                    onClick={() => handleStatusUpdate(task.id, "RESOLVED")}
                  >
                    {actionLoading === task.id
                      ? "Updating..."
                      : "Mark as Resolved"}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyTasks;

import { useEffect, useState } from "react";
import {
  getAllReports,
  reviewReport,
  getMaintenanceStaff,
  assignReport,
} from "../../services/adminService";

const AdminReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorities, setPriorities] = useState({});
  const [actionLoading, setActionLoading] = useState("");
  const [staff, setStaff] = useState([]);
  const [selectedStaff, setSelectedStaff] = useState({});

  const fetchReports = async () => {
    try {
      const data = await getAllReports();
      setReports(data.reports || []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load reports.");
    } finally {
      setLoading(false);
    }
  };
  const fetchStaff = async () => {
    try {
      const data = await getMaintenanceStaff();
      setStaff(
        (data.users || []).filter(
          (member) => member.accountStatus === "ACTIVE",
        ),
      );
    } catch (err) {
      setError("Failed to load maintenance staff.");
    }
  };

  useEffect(() => {
    fetchReports();
    fetchStaff();
  }, []);

  const handleAssign = async (reportId) => {
    const assignedToId = selectedStaff[reportId];

    if (!assignedToId) {
      setError("Please select a maintenance staff member.");
      return;
    }

    setError("");
    setActionLoading(reportId);

    try {
      await assignReport(reportId, assignedToId);
      await fetchReports();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to assign report.");
    } finally {
      setActionLoading("");
    }
  };

  const handleReview = async (id, status) => {
    setError("");
    setActionLoading(id);

    try {
      const priority = priorities[id] || "MEDIUM";

      await reviewReport(id, status, priority);
      await fetchReports();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to review report.");
    } finally {
      setActionLoading("");
    }
  };

  const filteredReports = reports.filter((report) => {
    const matchesStatus =
      statusFilter === "ALL" || report.status === statusFilter;

    const matchesCategory =
      categoryFilter === "ALL" || report.category === categoryFilter;

    return matchesStatus && matchesCategory;
  });

  if (loading) return <p>Loading reports...</p>;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Manage Reports</h1>
          <p>Review and manage student facility reports.</p>
        </div>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="report-filters">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">All Statuses</option>
          <option value="PENDING">Pending</option>
          <option value="APPROVED">Approved</option>
          <option value="REJECTED">Rejected</option>
          <option value="ASSIGNED">Assigned</option>
          <option value="IN_PROGRESS">In Progress</option>
          <option value="RESOLVED">Resolved</option>
          <option value="REOPENED">Reopened</option>
          <option value="CLOSED">Closed</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="ALL">All Categories</option>
          <option value="FURNITURE">Furniture</option>
          <option value="ELECTRICAL">Electrical</option>
          <option value="PLUMBING">Plumbing</option>
          <option value="INTERNET">Internet</option>
          <option value="CLASSROOM_EQUIPMENT">Classroom Equipment</option>
          <option value="BUILDING_MAINTENANCE">Building Maintenance</option>
          <option value="OTHER">Other</option>
        </select>
      </div>

      <p className="reports-count">
        Showing {filteredReports.length} of {reports.length} reports
      </p>

      {filteredReports.length === 0 ? (
        <div className="empty-state">
          <h3>No reports found</h3>
          <p>There are no reports matching your filters.</p>
        </div>
      ) : (
        <div className="reports-list">
          {filteredReports.map((report) => (
            <div className="admin-report-card" key={report.id}>
              <div className="admin-report-top">
                <div>
                  <h3>{report.title}</h3>
                  <p>{report.description}</p>
                </div>

                <span className={`status-badge ${report.status.toLowerCase()}`}>
                  {report.status.replaceAll("_", " ")}
                </span>
              </div>

              <div className="admin-report-details">
                <p>
                  <strong>Category:</strong>{" "}
                  {report.category.replaceAll("_", " ")}
                </p>

                <p>
                  <strong>Building:</strong> {report.building}
                </p>

                <p>
                  <strong>Location:</strong> {report.location}
                </p>

                <p>
                  <strong>Priority:</strong> {report.priority}
                </p>

                <p>
                  <strong>Submitted:</strong>{" "}
                  {new Date(report.createdAt).toLocaleString()}
                </p>

                <p>
                  <strong>Student ID:</strong> {report.studentId}
                </p>

                <p>
                  <strong>Assigned Staff:</strong>{" "}
                  {staff.find((member) => member.id === report.assignedToId)
                    ?.fullName || "Not assigned"}
                </p>
              </div>

              {/* Approve or reject pending reports */}
              {report.status === "PENDING" && (
                <div className="admin-review-actions">
                  <label>Set Priority</label>

                  <select
                    value={priorities[report.id] || report.priority}
                    onChange={(e) =>
                      setPriorities((previous) => ({
                        ...previous,
                        [report.id]: e.target.value,
                      }))
                    }
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                  </select>

                  <div className="admin-action-buttons">
                    <button
                      className="approve-button"
                      disabled={actionLoading === report.id}
                      onClick={() => handleReview(report.id, "APPROVED")}
                    >
                      {actionLoading === report.id
                        ? "Processing..."
                        : "Approve"}
                    </button>

                    <button
                      className="reject-button"
                      disabled={actionLoading === report.id}
                      onClick={() => handleReview(report.id, "REJECTED")}
                    >
                      Reject
                    </button>
                  </div>
                </div>
              )}

              {/* Assign maintenance staff to approved reports */}
              {report.status === "APPROVED" && (
                <div className="admin-review-actions">
                  <label>Assign Maintenance Staff</label>

                  <select
                    value={selectedStaff[report.id] || ""}
                    onChange={(e) =>
                      setSelectedStaff((previous) => ({
                        ...previous,
                        [report.id]: e.target.value,
                      }))
                    }
                  >
                    <option value="">Select maintenance staff</option>

                    {staff.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.fullName} - {member.email}
                      </option>
                    ))}
                  </select>

                  <button
                    className="approve-button"
                    disabled={actionLoading === report.id}
                    onClick={() => handleAssign(report.id)}
                  >
                    {actionLoading === report.id
                      ? "Assigning..."
                      : "Assign Task"}
                  </button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default AdminReports;

import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { getReportById, confirmReport } from "../../services/reportService";

const ReportDetails = () => {
  const { id } = useParams();

  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [actionLoading, setActionLoading] = useState(false);

  const fetchReport = async () => {
    try {
      const data = await getReportById(id);
      setReport(data.report || data);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load report.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReport();
  }, [id]);

  const handleConfirmation = async (status) => {
    setError("");
    setActionLoading(true);

    try {
      await confirmReport(id, status);
      await fetchReport();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to update report.");
    } finally {
      setActionLoading(false);
    }
  };

  if (loading) return <p>Loading report details...</p>;
  if (error && !report) return <p className="error-message">{error}</p>;
  if (!report) return <p>Report not found.</p>;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>Report Details</h1>
          <p>Full information about your submitted report.</p>
        </div>

        <Link to="/student/reports">Back to My Reports</Link>
      </div>

      {error && <p className="error-message">{error}</p>}

      <div className="details-card">
        <h2>{report.title}</h2>
        <p>{report.description}</p>

        <div className="details-grid">
          <div>
            <strong>Category</strong>
            <p>{report.category?.replaceAll("_", " ")}</p>
          </div>

          <div>
            <strong>Building</strong>
            <p>{report.building}</p>
          </div>

          <div>
            <strong>Location</strong>
            <p>{report.location}</p>
          </div>

          <div>
            <strong>Status</strong>
            <p>
              <span className={`status-badge ${report.status.toLowerCase()}`}>
                {report.status.replaceAll("_", " ")}
              </span>
            </p>
          </div>

          <div>
            <strong>Priority</strong>
            <p>{report.priority}</p>
          </div>

          <div>
            <strong>Submitted</strong>
            <p>{new Date(report.createdAt).toLocaleString()}</p>
          </div>

          <div>
            <strong>Assigned Maintenance Staff</strong>
            <p>{report.assignedTo?.fullName || "Not assigned yet"}</p>
          </div>
        </div>

        {report.status === "RESOLVED" && (
          <div className="confirmation-actions">
            <h3>Has the issue been fixed?</h3>
            <p>
              Confirm the resolution or reopen the report if the problem
              remains.
            </p>

            <button
              onClick={() => handleConfirmation("CLOSED")}
              disabled={actionLoading}
            >
              Confirm Resolution
            </button>

            <button
              className="reopen-button"
              onClick={() => handleConfirmation("REOPENED")}
              disabled={actionLoading}
            >
              Reopen Report
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default ReportDetails;

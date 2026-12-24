import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getMyReports } from "../../services/reportService";

const MyReports = () => {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchReports = async () => {
      try {
        const data = await getMyReports();
        setReports(data.reports || []);
      } catch (err) {
        setError(err.response?.data?.message || "Failed to load reports.");
      } finally {
        setLoading(false);
      }
    };

    fetchReports();
  }, []);

  if (loading) return <p>Loading reports...</p>;
  if (error) return <p className="error-message">{error}</p>;

  return (
    <div>
      <div className="page-heading">
        <div>
          <h1>My Reports</h1>
          <p>Track the facility issues you have submitted.</p>
        </div>

        <Link to="/student/submit-report" className="primary-button">
          + New Report
        </Link>
      </div>

      {reports.length === 0 ? (
        <div className="empty-state">
          <h3>No reports yet</h3>
          <p>You haven't submitted any facility reports.</p>
          <Link to="/student/submit-report" className="primary-button">
            Submit Your First Report
          </Link>
        </div>
      ) : (
        <div className="reports-list">
          {reports.map((report) => (
            <div className="report-card" key={report.id}>
              <div>
                <h3>{report.title}</h3>
                <p>{report.description}</p>
                <span>{report.category.replaceAll("_", " ")}</span>
                <span>
                  {report.building} - {report.location}
                </span>
                <small>
                  Submitted: {new Date(report.createdAt).toLocaleDateString()}
                </small>
              </div>

              <div className="report-meta">
                <span className={`status-badge ${report.status.toLowerCase()}`}>
                  {report.status.replaceAll("_", " ")}
                </span>

                <span className="priority-badge">{report.priority}</span>

                <Link to={`/student/reports/${report.id}`}>View Details</Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};

export default MyReports;

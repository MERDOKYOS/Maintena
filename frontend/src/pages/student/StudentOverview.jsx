import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { getDashboardStats } from "../../services/dashboardService";

const StudentOverview = () => {
  const { user } = useAuth();

  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchStats = async () => {
      try {
        const data = await getDashboardStats();
        setStats(data.stats);
      } catch (err) {
        setError(
          err.response?.data?.message || "Failed to load dashboard statistics.",
        );
      } finally {
        setLoading(false);
      }
    };

    fetchStats();
  }, []);

  const statCards = [
    { title: "Total Reports", value: stats?.totalReports ?? 0 },
    { title: "Pending", value: stats?.pendingReports ?? 0 },
    { title: "Approved", value: stats?.approvedReports ?? 0 },
    { title: "In Progress", value: stats?.inProgressReports ?? 0 },
    { title: "Resolved", value: stats?.resolvedReports ?? 0 },
    { title: "Reopened", value: stats?.reopenedReports ?? 0 },
    { title: "Rejected", value: stats?.rejectedReports ?? 0 },
  ];

  if (loading) return <p>Loading dashboard...</p>;

  if (error) return <p className="error-message">{error}</p>;

  return (
    <div>
      <div className="overview-heading">
        <div>
          <h1>Welcome, {user?.fullName}!</h1>
          <p>Here's an overview of your facility reports.</p>
        </div>

        <Link to="/student/submit-report" className="primary-button">
          + Submit Report
        </Link>
      </div>

      <div className="stats-grid">
        {statCards.map((card) => (
          <div className="stat-card" key={card.title}>
            <h3>{card.title}</h3>
            <p>{card.value}</p>
          </div>
        ))}
      </div>
    </div>
  );
};

export default StudentOverview;

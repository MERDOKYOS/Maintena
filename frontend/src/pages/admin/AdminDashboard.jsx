import { useEffect, useState } from "react";
import { getDashboardStats } from "../../services/dashboardService";

const AdminDashboard = () => {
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
    { title: "Pending Reports", value: stats?.pendingReports ?? 0 },
    { title: "Approved Reports", value: stats?.approvedReports ?? 0 },
    { title: "In Progress", value: stats?.inProgressReports ?? 0 },
    { title: "Resolved Reports", value: stats?.resolvedReports ?? 0 },
    { title: "Reopened Reports", value: stats?.reopenedReports ?? 0 },
    { title: "Rejected Reports", value: stats?.rejectedReports ?? 0 },
  ];

  if (loading) return <p>Loading admin dashboard...</p>;

  if (error) return <p className="error-message">{error}</p>;

  return (
    <div>
      <div className="overview-heading">
        <div>
          <h1>Administrator Overview</h1>
          <p>Monitor and manage university facility reports.</p>
        </div>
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

export default AdminDashboard;

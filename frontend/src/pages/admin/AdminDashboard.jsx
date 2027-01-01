import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { getAllReports, getAllUsers } from "../../services/adminService";
import { getDashboardStats } from "../../services/dashboardService";
import "../../styles/admin-overview.css";

const REPORT_STATUSES = [
  { key: "PENDING", label: "Pending", stat: "pendingReview", color: "#C28B3F" },
  { key: "APPROVED", label: "Approved", stat: "approvedReports", color: "#567C8D" },
  { key: "ASSIGNED", label: "Assigned", stat: "assignedReports", color: "#829BA8" },
  { key: "IN_PROGRESS", label: "In Progress", stat: "inProgressReports", color: "#2F4156" },
  { key: "RESOLVED", label: "Resolved", stat: "resolvedReports", color: "#49846D" },
  { key: "REOPENED", label: "Reopened", stat: "reopenedReports", color: "#B98252" },
  { key: "REJECTED", label: "Rejected", stat: "rejectedReports", color: "#A85E5B" },
];

const formatNumber = (value) =>
  new Intl.NumberFormat().format(Number(value) || 0);

const formatLabel = (value) =>
  value
    ? value
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    : "—";

const getErrorMessage = (error) =>
  error.response?.data?.message || "Dashboard data could not be loaded.";

const fetchOverviewData = async () => {
  const [statsData, reportsData, usersData] = await Promise.all([
    getDashboardStats(),
    getAllReports(),
    getAllUsers(),
  ]);

  return {
    stats: statsData.stats || {},
    reports: reportsData.reports || [],
    students: (usersData.users || []).filter((user) => user.role === "STUDENT"),
  };
};

const MetricIcon = ({ name }) => {
  const paths = {
    reports: (
      <>
        <rect x="5" y="3.5" width="14" height="17" rx="2" />
        <path d="M8.5 8h7M8.5 11.5h7M8.5 15h4" />
      </>
    ),
    pending: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="M12 7v5l3.5 2" />
      </>
    ),
    progress: (
      <>
        <path d="M4 17.5 9 12l3.5 3.5L20 7" />
        <path d="M14.5 7H20v5.5" />
      </>
    ),
    resolved: (
      <>
        <circle cx="12" cy="12" r="8.5" />
        <path d="m8.5 12 2.3 2.3 4.8-5" />
      </>
    ),
  };

  return (
    <svg
      aria-hidden="true"
      className="overview-metric-icon"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {paths[name]}
    </svg>
  );
};

const RefreshIcon = ({ refreshing }) => (
  <svg
    aria-hidden="true"
    className={refreshing ? "overview-refresh-icon is-refreshing" : "overview-refresh-icon"}
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.8"
    strokeLinecap="round"
    strokeLinejoin="round"
  >
    <path d="M20 7v5h-5M4 17v-5h5" />
    <path d="M5.6 9A7 7 0 0 1 18 6.5L20 12M4 12l2 5.5A7 7 0 0 0 18.4 15" />
  </svg>
);

const formatDate = (value, options) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, options).format(date);
};

const AdminDashboard = () => {
  const [overview, setOverview] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let current = true;

    fetchOverviewData()
      .then((data) => {
        if (current) setOverview(data);
      })
      .catch((requestError) => {
        if (current) setError(getErrorMessage(requestError));
      })
      .finally(() => {
        if (current) setLoading(false);
      });

    return () => {
      current = false;
    };
  }, []);

  const refreshOverview = async () => {
    setRefreshing(true);
    setError("");

    try {
      setOverview(await fetchOverviewData());
    } catch (requestError) {
      setError(getErrorMessage(requestError));
    } finally {
      setRefreshing(false);
    }
  };

  const stats = overview?.stats || {};
  const statusData = REPORT_STATUSES.map((status) => ({
    ...status,
    value: Number(stats[status.stat]) || 0,
  }));
  const statusTotal = statusData.reduce((total, status) => total + status.value, 0);
  const apiTotal = Number(stats.totalReports) || 0;
  const recentReports = [...(overview?.reports || [])]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);
  const studentsById = new Map(
    (overview?.students || []).map((student) => [student.id, student.fullName]),
  );

  const metrics = [
    {
      label: "Total reports",
      value: stats.totalReports,
      description: "All reports submitted",
      icon: "reports",
      tone: "navy",
    },
    {
      label: "Pending reports",
      value: stats.pendingReview ?? stats.pendingReports,
      description: "Awaiting administrator review",
      icon: "pending",
      tone: "amber",
    },
    {
      label: "In progress",
      value: stats.inProgressReports,
      description: "Currently being addressed",
      icon: "progress",
      tone: "teal",
    },
    {
      label: "Resolved reports",
      value: stats.resolvedReports,
      description: "Resolved or closed",
      icon: "resolved",
      tone: "green",
    },
  ];

  if (loading) {
    return (
      <div className="admin-overview" aria-busy="true" aria-live="polite">
        <div className="overview-skeleton overview-skeleton-heading" />
        <div className="overview-skeleton-metrics">
          {metrics.map((metric) => (
            <div className="overview-skeleton overview-skeleton-card" key={metric.label} />
          ))}
        </div>
        <div className="overview-skeleton-charts">
          <div className="overview-skeleton overview-skeleton-panel" />
          <div className="overview-skeleton overview-skeleton-panel" />
        </div>
        <p className="overview-loading-label">Loading campus reports…</p>
      </div>
    );
  }

  return (
    <div className="admin-overview" aria-busy={refreshing}>
      <header className="admin-overview-header">
        <div className="admin-overview-title">
          <p className="admin-overview-greeting">Good morning, Admin</p>
          <h1>Administrator Overview</h1>
          <p className="admin-overview-subtitle">
            Here&apos;s what&apos;s happening with campus facilities.
          </p>
        </div>

        <div className="admin-overview-actions">
          <time className="admin-overview-date" dateTime={new Date().toISOString()}>
            {formatDate(new Date(), {
              weekday: "long",
              month: "long",
              day: "numeric",
              year: "numeric",
            })}
          </time>
          <button
            type="button"
            className="admin-overview-refresh"
            onClick={refreshOverview}
            disabled={refreshing}
          >
            <RefreshIcon refreshing={refreshing} />
            {refreshing ? "Refreshing" : "Refresh"}
          </button>
        </div>
      </header>

      {error && (
        <div className="admin-overview-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={refreshOverview} disabled={refreshing}>
            Try again
          </button>
        </div>
      )}

      {overview && (
        <>
          <section className="overview-metrics" aria-label="Report summary">
            {metrics.map((metric) => (
              <article className="overview-metric-card" key={metric.label}>
                <div className={`overview-metric-symbol tone-${metric.tone}`}>
                  <MetricIcon name={metric.icon} />
                </div>
                <div className="overview-metric-copy">
                  <p>{metric.label}</p>
                  <strong>{formatNumber(metric.value)}</strong>
                  <span>{metric.description}</span>
                </div>
              </article>
            ))}
          </section>

          <section className="overview-analytics" aria-label="Report analytics">
            <article className="overview-panel overview-status-panel">
              <div className="overview-panel-heading">
                <div>
                  <h2>Reports by status</h2>
                  <p>Distribution of submitted facility reports</p>
                </div>
                <span className="overview-period-label">All time</span>
              </div>

              {statusTotal > 0 ? (
                <div className="overview-donut-layout">
                  <div className="overview-donut-wrap">
                    <svg
                      className="overview-donut"
                      viewBox="0 0 160 160"
                      role="img"
                      aria-label={`Report status distribution, ${formatNumber(apiTotal)} total reports`}
                    >
                      <circle
                        className="overview-donut-track"
                        cx="80"
                        cy="80"
                        r="57"
                      />
                      {(() => {
                        const circumference = 2 * Math.PI * 57;
                        let offset = 0;

                        return statusData.map((status) => {
                          const length = (status.value / statusTotal) * circumference;
                          const segment = (
                            <circle
                              key={status.key}
                              className="overview-donut-segment"
                              cx="80"
                              cy="80"
                              r="57"
                              stroke={status.color}
                              strokeDasharray={`${length} ${circumference - length}`}
                              strokeDashoffset={-offset}
                            />
                          );
                          offset += length;
                          return segment;
                        });
                      })()}
                    </svg>
                    <div className="overview-donut-center" aria-hidden="true">
                      <strong>{formatNumber(apiTotal)}</strong>
                      <span>Total reports</span>
                    </div>
                  </div>

                  <ul className="overview-status-legend">
                    {statusData.map((status) => (
                      <li key={status.key}>
                        <span
                          className="overview-legend-dot"
                          style={{ "--status-color": status.color }}
                          aria-hidden="true"
                        />
                        <span className="overview-legend-label">{status.label}</span>
                        <strong>{formatNumber(status.value)}</strong>
                      </li>
                    ))}
                  </ul>
                </div>
              ) : (
                <div className="overview-chart-empty">
                  <div className="overview-empty-mark" aria-hidden="true">
                    <span />
                    <span />
                    <span />
                  </div>
                  <strong>No report data yet</strong>
                  <p>Status distribution will appear when reports are submitted.</p>
                </div>
              )}
              <p className="overview-chart-note">
                Resolved includes reports marked resolved or closed.
              </p>
            </article>

            <article className="overview-panel overview-bars-panel">
              <div className="overview-panel-heading">
                <div>
                  <h2>Reports overview</h2>
                  <p>Volume across each report status</p>
                </div>
                <span className="overview-period-label">All time</span>
              </div>

              {statusTotal > 0 ? (
                <div className="overview-bars" role="img" aria-label="Bar chart of report counts by status">
                  {statusData.map((status) => (
                    <div className="overview-bar-row" key={status.key}>
                      <span className="overview-bar-label">{status.label}</span>
                      <div className="overview-bar-track">
                        <span
                          className="overview-bar-fill"
                          style={{
                            "--status-color": status.color,
                            width: `${(status.value / Math.max(...statusData.map((item) => item.value), 1)) * 100}%`,
                          }}
                        />
                      </div>
                      <strong className="overview-bar-value">
                        {formatNumber(status.value)}
                      </strong>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="overview-chart-empty overview-bars-empty">
                  <strong>No reports to compare</strong>
                  <p>Counts will appear here as the campus team receives reports.</p>
                </div>
              )}
            </article>
          </section>

          <section className="overview-panel overview-recent-panel">
            <div className="overview-panel-heading overview-recent-heading">
              <div>
                <h2>Recent reports</h2>
                <p>The latest facility issues submitted across campus</p>
              </div>
              <Link to="/admin/reports" className="overview-manage-link">
                Manage reports
                <span aria-hidden="true">→</span>
              </Link>
            </div>

            {recentReports.length > 0 ? (
              <div className="overview-reports-table-wrap">
                <table className="overview-reports-table">
                  <thead>
                    <tr>
                      <th scope="col">Report</th>
                      <th scope="col">Category</th>
                      <th scope="col">Location</th>
                      <th scope="col">Student</th>
                      <th scope="col">Status</th>
                      <th scope="col">Priority</th>
                      <th scope="col">Date</th>
                    </tr>
                  </thead>
                  <tbody>
                    {recentReports.map((report) => {
                      const statusClass = (report.status || "unknown")
                        .toLowerCase()
                        .replaceAll("_", "-");
                      const location = [report.building, report.location]
                        .filter(Boolean)
                        .join(" · ");

                      return (
                        <tr key={report.id}>
                          <td data-label="Report">
                            <span className="overview-report-title">
                              {report.title}
                            </span>
                          </td>
                          <td data-label="Category">
                            {formatLabel(report.category)}
                          </td>
                          <td data-label="Location">
                            {location || "—"}
                          </td>
                          <td data-label="Student">
                            {studentsById.get(report.studentId) || "Student"}
                          </td>
                          <td data-label="Status">
                            <span className={`overview-status-pill status-${statusClass}`}>
                              {formatLabel(report.status)}
                            </span>
                          </td>
                          <td data-label="Priority">
                            <span className={`overview-priority priority-${(report.priority || "").toLowerCase()}`}>
                              {formatLabel(report.priority)}
                            </span>
                          </td>
                          <td data-label="Date">
                            <time dateTime={report.createdAt}>
                              {formatDate(report.createdAt, {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </time>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="overview-reports-empty">
                <strong>No reports have been submitted</strong>
                <p>New campus facility reports will appear here.</p>
              </div>
            )}
          </section>
        </>
      )}
    </div>
  );
};

export default AdminDashboard;

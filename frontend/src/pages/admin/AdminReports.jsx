import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  assignReport,
  getAllReports,
  getAllUsers,
  getMaintenanceStaff,
  reviewReport,
} from "../../services/adminService";
import "../../styles/admin-reports.css";

const PRIORITY_OPTIONS = ["LOW", "MEDIUM", "HIGH"];

const formatLabel = (value) =>
  value
    ? String(value)
        .toLowerCase()
        .split("_")
        .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
        .join(" ")
    : "—";

const formatNumber = (value) => new Intl.NumberFormat().format(value || 0);

const formatDate = (value) => {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "—";

  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
};

const getErrorMessage = (error, fallback) =>
  error?.response?.data?.message || fallback;

const readResult = (result, fallback) =>
  result.status === "rejected"
    ? getErrorMessage(result.reason, fallback)
    : "";

const fetchManageReportsData = async () => {
  const [reportsResult, staffResult, usersResult] = await Promise.allSettled([
    getAllReports(),
    getMaintenanceStaff(),
    getAllUsers(),
  ]);

  return {
    reports:
      reportsResult.status === "fulfilled"
        ? reportsResult.value.reports || []
        : null,
    staff:
      staffResult.status === "fulfilled"
        ? (staffResult.value.users || []).filter(
            (member) => member.accountStatus === "ACTIVE",
          )
        : null,
    students:
      usersResult.status === "fulfilled"
        ? (usersResult.value.users || []).filter(
            (user) => user.role === "STUDENT",
          )
        : null,
    errors: [
      readResult(reportsResult, "Failed to load reports."),
      readResult(staffResult, "Maintenance staff could not be loaded."),
      readResult(usersResult, "Student names could not be loaded."),
    ].filter(Boolean),
  };
};

const applyManageReportsData = (
  data,
  setReports,
  setStaff,
  setStudents,
  setError,
) => {
  if (data.reports !== null) setReports(data.reports);
  if (data.staff !== null) setStaff(data.staff);
  if (data.students !== null) setStudents(data.students);
  setError(data.errors.join(" "));
};

const StatusBadge = ({ status }) => (
  <span
    className={`manage-reports-status status-${String(status || "unknown")
      .toLowerCase()
      .replaceAll("_", "-")}`}
  >
    {formatLabel(status)}
  </span>
);

const PriorityBadge = ({ priority }) => (
  <span
    className={`manage-reports-priority priority-${String(priority || "unknown").toLowerCase()}`}
  >
    <span aria-hidden="true" />
    {formatLabel(priority)}
  </span>
);

const AdminReports = () => {
  const [reports, setReports] = useState(null);
  const [staff, setStaff] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [priorityFilter, setPriorityFilter] = useState("ALL");
  const [categoryFilter, setCategoryFilter] = useState("ALL");
  const [priorities, setPriorities] = useState({});
  const [selectedStaff, setSelectedStaff] = useState({});
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState("");
  const [selectedReportId, setSelectedReportId] = useState(null);
  const mountedRef = useRef(false);
  const dialogRef = useRef(null);

  const loadData = useCallback(async () => {
    setRefreshing(true);
    setSuccess("");
    setError("");

    try {
      const data = await fetchManageReportsData();
      if (!mountedRef.current) return;

      applyManageReportsData(
        data,
        setReports,
        setStaff,
        setStudents,
        setError,
      );
    } finally {
      if (mountedRef.current) {
        setRefreshing(false);
      }
    }
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    fetchManageReportsData()
      .then((data) => {
        if (mountedRef.current) {
          applyManageReportsData(
            data,
            setReports,
            setStaff,
            setStudents,
            setError,
          );
        }
      })
      .finally(() => {
        if (mountedRef.current) setLoading(false);
      });

    return () => {
      mountedRef.current = false;
    };
  }, []);

  const studentNames = useMemo(
    () => new Map(students.map((student) => [student.id, student.fullName])),
    [students],
  );
  const staffNames = useMemo(
    () => new Map(staff.map((member) => [member.id, member.fullName])),
    [staff],
  );
  const selectedReport = reports?.find(
    (report) => report.id === selectedReportId,
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (selectedReport && !dialog.open) dialog.showModal();
    else if (!selectedReport && dialog.open) dialog.close();
  }, [selectedReport]);

  const reportList = [...(reports || [])].sort(
    (first, second) =>
      new Date(second.createdAt) - new Date(first.createdAt),
  );
  const statuses = [...new Set(reportList.map((report) => report.status).filter(Boolean))];
  const prioritiesAvailable = [
    ...new Set(reportList.map((report) => report.priority).filter(Boolean)),
  ];
  const categories = [
    ...new Set(reportList.map((report) => report.category).filter(Boolean)),
  ];

  const summary = [
    { label: "Total reports", value: reportList.length, tone: "navy" },
    {
      label: "Pending",
      value: reportList.filter((report) => report.status === "PENDING").length,
      tone: "amber",
    },
    {
      label: "Approved",
      value: reportList.filter((report) => report.status === "APPROVED").length,
      tone: "blue",
    },
    {
      label: "In progress",
      value: reportList.filter((report) => report.status === "IN_PROGRESS").length,
      tone: "teal",
    },
    {
      label: "Resolved",
      value: reportList.filter(
        (report) => report.status === "RESOLVED" || report.status === "CLOSED",
      ).length,
      tone: "green",
    },
  ];

  const filteredReports = reportList.filter((report) => {
    const studentName = studentNames.get(report.studentId) || "";
    const searchableText = [
      report.title,
      report.description,
      report.category,
      report.building,
      report.location,
      report.priority,
      report.status,
      report.studentId,
      studentName,
    ]
      .filter(Boolean)
      .join(" ")
      .toLowerCase();

    return (
      (!search.trim() || searchableText.includes(search.trim().toLowerCase())) &&
      (statusFilter === "ALL" || report.status === statusFilter) &&
      (priorityFilter === "ALL" || report.priority === priorityFilter) &&
      (categoryFilter === "ALL" || report.category === categoryFilter)
    );
  });

  const hasFilters =
    Boolean(search) ||
    statusFilter !== "ALL" ||
    priorityFilter !== "ALL" ||
    categoryFilter !== "ALL";

  const clearFilters = () => {
    setSearch("");
    setStatusFilter("ALL");
    setPriorityFilter("ALL");
    setCategoryFilter("ALL");
  };

  const handleReview = async (status) => {
    if (!selectedReport) return;

    setActionError("");
    setActionLoading(true);

    try {
      const result = await reviewReport(
        selectedReport.id,
        status,
        priorities[selectedReport.id] || selectedReport.priority || "MEDIUM",
      );
      setReports((current) =>
        current.map((report) =>
          report.id === selectedReport.id ? result.report : report,
        ),
      );
      setSuccess(result.message || `Report ${formatLabel(status).toLowerCase()}.`);
      setSelectedReportId(null);
    } catch (requestError) {
      setActionError(
        getErrorMessage(requestError, "Failed to review this report."),
      );
    } finally {
      setActionLoading(false);
    }
  };

  const handleAssign = async () => {
    if (!selectedReport) return;

    const assignedToId = selectedStaff[selectedReport.id];
    if (!assignedToId) {
      setActionError("Select an active maintenance staff member to continue.");
      return;
    }

    setActionError("");
    setActionLoading(true);

    try {
      const result = await assignReport(selectedReport.id, assignedToId);
      setReports((current) =>
        current.map((report) =>
          report.id === selectedReport.id ? result.report : report,
        ),
      );
      setSuccess(result.message || "Report assigned successfully.");
      setSelectedReportId(null);
    } catch (requestError) {
      setActionError(
        getErrorMessage(requestError, "Failed to assign this report."),
      );
    } finally {
      setActionLoading(false);
    }
  };

  const openReport = (report) => {
    setActionError("");
    setSelectedReportId(report.id);
  };

  const closeReport = () => {
    if (!actionLoading) {
      setActionError("");
      setSelectedReportId(null);
    }
  };

  if (loading) {
    return (
      <div className="manage-reports" aria-busy="true" aria-live="polite">
        <div className="manage-reports-skeleton-heading" />
        <div className="manage-reports-skeleton-stats">
          {summary.map((item) => (
            <div className="manage-reports-skeleton-card" key={item.label} />
          ))}
        </div>
        <div className="manage-reports-skeleton-table" />
        <p className="manage-reports-loading">Loading reports…</p>
      </div>
    );
  }

  return (
    <div className="manage-reports" aria-busy={refreshing}>
      <header className="manage-reports-header">
        <div className="manage-reports-heading">
          <span className="manage-reports-eyebrow">Campus operations</span>
          <h1>Manage Reports</h1>
          <p>Review submitted facility issues and coordinate their resolution.</p>
        </div>
        <button
          type="button"
          className="manage-reports-refresh"
          onClick={() => loadData()}
          disabled={refreshing}
        >
          <svg
            aria-hidden="true"
            className={refreshing ? "is-spinning" : ""}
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
          {refreshing ? "Refreshing" : "Refresh"}
        </button>
      </header>

      {error && (
        <div className="manage-reports-alert alert-error" role="alert">
          <span>{error}</span>
          <button type="button" onClick={() => loadData()} disabled={refreshing}>
            Retry
          </button>
        </div>
      )}
      {success && (
        <div className="manage-reports-alert alert-success" role="status">
          <span>{success}</span>
          <button
            type="button"
            aria-label="Dismiss success message"
            onClick={() => setSuccess("")}
          >
            ×
          </button>
        </div>
      )}

      {reports !== null && (
        <>
          <section className="manage-reports-summary" aria-label="Report summary">
            {summary.map((item) => (
              <article className="manage-reports-stat" key={item.label}>
                <span className={`manage-reports-stat-mark tone-${item.tone}`} />
                <div>
                  <p>{item.label}</p>
                  <strong>{formatNumber(item.value)}</strong>
                </div>
              </article>
            ))}
          </section>

          <section
            className="manage-reports-workspace"
            aria-label="Search and filter reports"
          >
            <div className="manage-reports-toolbar">
              <label className="manage-reports-search">
                <svg
                  aria-hidden="true"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                >
                  <circle cx="10.8" cy="10.8" r="6.8" />
                  <path d="m16 16 4.2 4.2" />
                </svg>
                <input
                  type="search"
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder="Search reports, students or locations"
                  aria-label="Search reports"
                />
              </label>

              <div className="manage-reports-filters">
                <label>
                  <span className="sr-only">Filter by status</span>
                  <select
                    value={statusFilter}
                    onChange={(event) => setStatusFilter(event.target.value)}
                    aria-label="Filter by status"
                  >
                    <option value="ALL">All statuses</option>
                    {statuses.map((status) => (
                      <option key={status} value={status}>
                        {formatLabel(status)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="sr-only">Filter by priority</span>
                  <select
                    value={priorityFilter}
                    onChange={(event) => setPriorityFilter(event.target.value)}
                    aria-label="Filter by priority"
                  >
                    <option value="ALL">All priorities</option>
                    {prioritiesAvailable.map((priority) => (
                      <option key={priority} value={priority}>
                        {formatLabel(priority)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  <span className="sr-only">Filter by category</span>
                  <select
                    value={categoryFilter}
                    onChange={(event) => setCategoryFilter(event.target.value)}
                    aria-label="Filter by category"
                  >
                    <option value="ALL">All categories</option>
                    {categories.map((category) => (
                      <option key={category} value={category}>
                        {formatLabel(category)}
                      </option>
                    ))}
                  </select>
                </label>
              </div>
            </div>

            <div className="manage-reports-results">
              <p>
                Showing <strong>{formatNumber(filteredReports.length)}</strong>{" "}
                of {formatNumber(reportList.length)} reports
              </p>
              {hasFilters && (
                <button type="button" onClick={clearFilters}>
                  Clear filters
                </button>
              )}
            </div>

            {filteredReports.length > 0 ? (
              <div className="manage-reports-table-wrap">
                <table className="manage-reports-table">
                  <thead>
                    <tr>
                      <th scope="col">Report</th>
                      <th scope="col">Category</th>
                      <th scope="col">Student</th>
                      <th scope="col">Location</th>
                      <th scope="col">Submitted</th>
                      <th scope="col">Priority</th>
                      <th scope="col">Status</th>
                      <th scope="col">Actions</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map((report) => (
                      <tr key={report.id}>
                        <td data-label="Report">
                          <span className="manage-reports-title">
                            {report.title || "Untitled report"}
                          </span>
                          <span className="manage-reports-description">
                            {report.description}
                          </span>
                        </td>
                        <td data-label="Category">
                          {formatLabel(report.category)}
                        </td>
                        <td data-label="Student">
                          {studentNames.get(report.studentId) || "Unknown student"}
                        </td>
                        <td data-label="Location">
                          <span className="manage-reports-location">
                            {[report.building, report.location]
                              .filter(Boolean)
                              .join(" · ") || "—"}
                          </span>
                        </td>
                        <td data-label="Submitted">
                          <time dateTime={report.createdAt}>
                            {formatDate(report.createdAt)}
                          </time>
                        </td>
                        <td data-label="Priority">
                          <PriorityBadge priority={report.priority} />
                        </td>
                        <td data-label="Status">
                          <StatusBadge status={report.status} />
                        </td>
                        <td data-label="Actions">
                          <button
                            type="button"
                            className="manage-reports-view"
                            onClick={() => openReport(report)}
                          >
                            {report.status === "PENDING"
                              ? "Review"
                              : report.status === "APPROVED"
                                ? "Assign"
                                : "View"}
                            <span aria-hidden="true">→</span>
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="manage-reports-empty">
                <span className="manage-reports-empty-icon" aria-hidden="true">
                  <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6">
                    <rect x="4" y="4" width="16" height="16" rx="3" />
                    <path d="M8 9h8M8 13h5" />
                  </svg>
                </span>
                <h2>
                  {hasFilters ? "No matching reports" : "No reports yet"}
                </h2>
                <p>
                  {hasFilters
                    ? "Try adjusting your search or filters to find a report."
                    : "Submitted facility reports will appear here."}
                </p>
                {hasFilters && (
                  <button type="button" onClick={clearFilters}>
                    Clear filters
                  </button>
                )}
              </div>
            )}
          </section>
        </>
      )}

      <dialog
        ref={dialogRef}
        className="manage-reports-dialog"
        aria-labelledby="manage-report-dialog-title"
        onClose={() => {
          setSelectedReportId(null);
          setActionError("");
        }}
        onClick={(event) => {
          if (event.target === event.currentTarget) closeReport();
        }}
      >
        {selectedReport && (
          <div className="manage-report-detail">
            <header className="manage-report-detail-header">
              <div>
                <span className="manage-report-detail-eyebrow">Report details</span>
                <h2 id="manage-report-dialog-title">
                  {selectedReport.title || "Untitled report"}
                </h2>
              </div>
              <button
                type="button"
                className="manage-report-close"
                aria-label="Close report details"
                onClick={closeReport}
                disabled={actionLoading}
              >
                ×
              </button>
            </header>

            <div className="manage-report-detail-status">
              <StatusBadge status={selectedReport.status} />
              <PriorityBadge priority={selectedReport.priority} />
            </div>

            <p className="manage-report-description">
              {selectedReport.description || "No description provided."}
            </p>

            <dl className="manage-report-detail-grid">
              <div>
                <dt>Category</dt>
                <dd>{formatLabel(selectedReport.category)}</dd>
              </div>
              <div>
                <dt>Student</dt>
                <dd>
                  {studentNames.get(selectedReport.studentId) || "Unknown student"}
                </dd>
              </div>
              <div>
                <dt>Building</dt>
                <dd>{selectedReport.building || "—"}</dd>
              </div>
              <div>
                <dt>Location</dt>
                <dd>{selectedReport.location || "—"}</dd>
              </div>
              <div>
                <dt>Submitted</dt>
                <dd>{formatDate(selectedReport.createdAt)}</dd>
              </div>
              <div>
                <dt>Assigned maintenance staff</dt>
                <dd>
                  {staffNames.get(selectedReport.assignedToId) || "Not assigned"}
                </dd>
              </div>
            </dl>

            {actionError && (
              <div className="manage-reports-alert alert-error" role="alert">
                {actionError}
              </div>
            )}

            {selectedReport.status === "PENDING" && (
              <section className="manage-report-action-panel">
                <div className="manage-report-action-copy">
                  <h3>Review this report</h3>
                  <p>Set the priority before approving or rejecting.</p>
                </div>
                <label className="manage-report-field">
                  <span>Priority</span>
                  <select
                    value={
                      priorities[selectedReport.id] ||
                      selectedReport.priority ||
                      "MEDIUM"
                    }
                    onChange={(event) =>
                      setPriorities((current) => ({
                        ...current,
                        [selectedReport.id]: event.target.value,
                      }))
                    }
                  >
                    {PRIORITY_OPTIONS.map((priority) => (
                      <option key={priority} value={priority}>
                        {formatLabel(priority)}
                      </option>
                    ))}
                  </select>
                </label>
                <div className="manage-report-action-buttons">
                  <button
                    type="button"
                    className="manage-report-approve"
                    disabled={actionLoading}
                    onClick={() => handleReview("APPROVED")}
                  >
                    {actionLoading ? "Saving…" : "Approve report"}
                  </button>
                  <button
                    type="button"
                    className="manage-report-reject"
                    disabled={actionLoading}
                    onClick={() => handleReview("REJECTED")}
                  >
                    Reject
                  </button>
                </div>
              </section>
            )}

            {selectedReport.status === "APPROVED" && (
              <section className="manage-report-action-panel">
                <div className="manage-report-action-copy">
                  <h3>Assign maintenance staff</h3>
                  <p>Choose an active staff member to begin the work.</p>
                </div>
                {staff.length > 0 ? (
                  <>
                    <label className="manage-report-field">
                      <span>Maintenance staff</span>
                      <select
                        value={selectedStaff[selectedReport.id] || ""}
                        onChange={(event) =>
                          setSelectedStaff((current) => ({
                            ...current,
                            [selectedReport.id]: event.target.value,
                          }))
                        }
                      >
                        <option value="">Select a staff member</option>
                        {staff.map((member) => (
                          <option key={member.id} value={member.id}>
                            {member.fullName}
                            {member.email ? ` · ${member.email}` : ""}
                          </option>
                        ))}
                      </select>
                    </label>
                    <button
                      type="button"
                      className="manage-report-approve"
                      disabled={actionLoading || !selectedStaff[selectedReport.id]}
                      onClick={handleAssign}
                    >
                      {actionLoading ? "Assigning…" : "Assign report"}
                    </button>
                  </>
                ) : (
                  <p className="manage-report-no-staff">
                    No active maintenance staff are currently available.
                  </p>
                )}
              </section>
            )}

            {!["PENDING", "APPROVED"].includes(selectedReport.status) && (
              <div className="manage-report-detail-footer">
                <span>There are no further actions available for this status.</span>
                <button
                  type="button"
                  className="manage-report-dismiss"
                  onClick={closeReport}
                >
                  Done
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </div>
  );
};

export default AdminReports;

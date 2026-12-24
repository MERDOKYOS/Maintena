import { db } from "../prisma/db.ts";

// GET DASHBOARD STATISTICS
export const getDashboardStats = async (req, res) => {
  try {
    let reports;

    // Retrieve records based on the logged-in user's role
    if (req.user.role === "STUDENT") {
      reports = await db.orm.public.IssueReport.where({
        studentId: req.user.id,
      }).all();
    } else if (req.user.role === "MAINTENANCE") {
      reports = await db.orm.public.IssueReport.where({
        assignedToId: req.user.id,
      }).all();
    } else if (req.user.role === "ADMIN") {
      reports = await db.orm.public.IssueReport.all();
    } else {
      return res.status(403).json({
        message: "You are not authorized to view dashboard statistics.",
      });
    }

    // Count reports by status
    const countStatus = (status) =>
      reports.filter((report) => report.status === status).length;

    // Common statistics
    const totalReports = reports.length;
    const pendingReports = countStatus("PENDING");
    const approvedReports = countStatus("APPROVED");
    const assignedReports = countStatus("ASSIGNED");
    const inProgressReports = countStatus("IN_PROGRESS");
    const resolvedReports = countStatus("RESOLVED") + countStatus("CLOSED");
    const reopenedReports = countStatus("REOPENED");
    const rejectedReports = countStatus("REJECTED");

    let stats;

    if (req.user.role === "STUDENT") {
      stats = {
        totalReports,
        pendingReports,
        approvedReports,
        inProgressReports,
        resolvedReports,
        reopenedReports,
        rejectedReports,
      };
    } else if (req.user.role === "ADMIN") {
      stats = {
        totalReports,
        pendingReview: pendingReports,
        approvedReports,
        assignedReports,
        inProgressReports,
        resolvedReports,
        reopenedReports,
        rejectedReports,
      };
    } else {
      stats = {
        totalAssignedTasks: totalReports,
        assignedTasks: assignedReports,
        inProgressTasks: inProgressReports,
        completedTasks: resolvedReports,
        reopenedTasks: reopenedReports,
      };
    }

    return res.status(200).json({
      message: "Dashboard statistics retrieved successfully.",
      stats,
    });
  } catch (error) {
    console.error("Dashboard statistics error:", error);

    return res.status(500).json({
      message: "Failed to retrieve dashboard statistics.",
    });
  }
};

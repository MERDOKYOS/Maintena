import { db } from "../prisma/db.ts";
import createNotification from "../utils/createNotification.js";

// CREATE A NEW REPORT
export const createReport = async (req, res) => {
  try {
    const { title, description, category, building, location } = req.body;

    // Check required fields
    if (!title || !description || !category || !building || !location) {
      return res.status(400).json({
        message: "All report fields are required.",
      });
    }

    // Validate category
    const allowedCategories = [
      "ELECTRICAL",
      "PLUMBING",
      "FURNITURE",
      "INTERNET",
      "CLASSROOM_EQUIPMENT",
      "BUILDING_MAINTENANCE",
      "OTHER",
    ];

    if (!allowedCategories.includes(category)) {
      return res.status(400).json({
        message: "Invalid issue category.",
      });
    }

    // Create report in database
    const report = await db.orm.public.IssueReport.create({
      title: title.trim(),
      description: description.trim(),
      category,
      building: building.trim(),
      location: location.trim(),
      studentId: req.user.id,
    });

    await createNotification({
      userId: req.user.id,
      title: "Report Submitted",
      message: `Your report "${report.title}" has been submitted successfully.`,
      type: "REPORT_SUBMITTED",
    });

    try {
      const administrators = await db.orm.public.User.where({
        role: "ADMIN",
        accountStatus: "ACTIVE",
      }).all();

      await Promise.all(
        administrators.map((administrator) =>
          createNotification({
            userId: administrator.id,
            title: "New Report Submitted",
            message: `A new report "${report.title}" was submitted and is awaiting review.`,
            type: "REPORT_SUBMITTED",
          }),
        ),
      );
    } catch (notificationError) {
      console.error("Notify administrators of new report error:", notificationError);
    }

    return res.status(201).json({
      message: "Issue reported successfully.",
      report,
    });
  } catch (error) {
    console.error("Create report error:", error);

    return res.status(500).json({
      message: "Failed to submit issue report.",
    });
  }
};

// GET ALL REPORTS SUBMITTED BY THE LOGGED-IN STUDENT
export const getMyReports = async (req, res) => {
  try {
    const reports = await db.orm.public.IssueReport.where({
      studentId: req.user.id,
    }).all();

    return res.status(200).json({
      message: "Your reports retrieved successfully.",
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Get my reports error:", error);

    return res.status(500).json({
      message: "Failed to retrieve your reports.",
    });
  }
};

// GET A SINGLE REPORT
export const getReportById = async (req, res) => {
  try {
    const { id } = req.params;

    const report = await db.orm.public.IssueReport.where({
      id,
      studentId: req.user.id,
    }).first();

    if (!report) {
      return res.status(404).json({
        message: "Report not found.",
      });
    }

    return res.status(200).json({
      message: "Report retrieved successfully.",
      report,
    });
  } catch (error) {
    console.error("Get report error:", error);

    return res.status(500).json({
      message: "Failed to retrieve report.",
    });
  }
};

// ADMIN: GET ALL REPORTS
export const getAllReports = async (req, res) => {
  try {
    const reports = await db.orm.public.IssueReport.all();

    return res.status(200).json({
      message: "All reports retrieved successfully.",
      count: reports.length,
      reports,
    });
  } catch (error) {
    console.error("Get all reports error:", error);

    return res.status(500).json({
      message: "Failed to retrieve reports.",
    });
  }
};

// ADMIN: APPROVE OR REJECT A REPORT
export const reviewReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { status, priority } = req.body;

    // Only APPROVED or REJECTED are allowed
    const allowedStatuses = ["APPROVED", "REJECTED"];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Status must be APPROVED or REJECTED.",
      });
    }

    // Priority is optional, but if supplied it must be valid
    const allowedPriorities = ["LOW", "MEDIUM", "HIGH"];

    if (priority && !allowedPriorities.includes(priority)) {
      return res.status(400).json({
        message: "Priority must be LOW, MEDIUM or HIGH.",
      });
    }

    // Find the report
    const existingReport = await db.orm.public.IssueReport.where({
      id,
    }).first();

    if (!existingReport) {
      return res.status(404).json({
        message: "Report not found.",
      });
    }

    // Prepare the fields to update
    const updateData = {
      status,
      updatedAt: new Date(),
    };

    // Update priority only when provided
    if (priority) {
      updateData.priority = priority;
    }

    // Update the report
    const updatedReport = await db.orm.public.IssueReport.where({
      id,
    }).updateFirst(updateData);

    await createNotification({
      userId: updatedReport.studentId,

      title: status === "APPROVED" ? "Report Approved" : "Report Rejected",

      message:
        status === "APPROVED"
          ? `Your report "${updatedReport.title}" has been approved.`
          : `Your report "${updatedReport.title}" has been rejected.`,

      type: status === "APPROVED" ? "REPORT_APPROVED" : "REPORT_REJECTED",
    });

    return res.status(200).json({
      message: `Report ${status.toLowerCase()} successfully.`,
      report: updatedReport,
    });
  } catch (error) {
    console.error("Review report error:", error);

    return res.status(500).json({
      message: "Failed to review report.",
    });
  }
};

// ADMIN: ASSIGN A REPORT TO MAINTENANCE STAFF
export const assignReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { assignedToId } = req.body;

    if (!assignedToId) {
      return res.status(400).json({
        message: "Maintenance staff ID is required.",
      });
    }

    // Find the report
    const report = await db.orm.public.IssueReport.where({ id }).first();

    if (!report) {
      return res.status(404).json({
        message: "Report not found.",
      });
    }

    // Only approved reports can be assigned
    if (report.status !== "APPROVED") {
      return res.status(400).json({
        message: "Only approved reports can be assigned.",
      });
    }

    // Check whether the selected user exists and is maintenance staff
    const maintenanceStaff = await db.orm.public.User.where({
      id: assignedToId,
      role: "MAINTENANCE",
    }).first();

    if (!maintenanceStaff) {
      return res.status(404).json({
        message: "Maintenance staff member not found.",
      });
    }

    // Assign the report
    const updatedReport = await db.orm.public.IssueReport.where({
      id,
    }).updateFirst({
      assignedToId: maintenanceStaff.id,
      status: "ASSIGNED",
      updatedAt: new Date(),
    });

    // Notify the student
    await createNotification({
      userId: updatedReport.studentId,
      title: "Maintenance Assigned",
      message: `Maintenance staff has been assigned to your report "${updatedReport.title}".`,
      type: "REPORT_ASSIGNED",
    });

    // Notify maintenance staff
    await createNotification({
      userId: maintenanceStaff.id,
      title: "New Task Assigned",
      message: `You have been assigned a new task: "${updatedReport.title}".`,
      type: "REPORT_ASSIGNED",
    });

    return res.status(200).json({
      message: "Report assigned successfully.",
      report: updatedReport,
    });
  } catch (error) {
    console.error("Assign report error:", error);

    return res.status(500).json({
      message: "Failed to assign report.",
    });
  }
};
// MAINTENANCE: GET ASSIGNED TASKS
export const getMyAssignedTasks = async (req, res) => {
  try {
    const tasks = await db.orm.public.IssueReport.where({
      assignedToId: req.user.id,
    }).all();

    return res.status(200).json({
      message: "Assigned tasks retrieved successfully.",
      count: tasks.length,
      tasks,
    });
  } catch (error) {
    console.error("Get assigned tasks error:", error);

    return res.status(500).json({
      message: "Failed to retrieve assigned tasks.",
    });
  }
};
// MAINTENANCE: UPDATE TASK STATUS
export const updateTaskStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    if (!["IN_PROGRESS", "RESOLVED"].includes(status)) {
      return res.status(400).json({
        message: "Status must be IN_PROGRESS or RESOLVED.",
      });
    }

    const task = await db.orm.public.IssueReport.where({
      id,
      assignedToId: req.user.id,
    }).first();

    if (!task) {
      return res.status(404).json({
        message: "Assigned task not found.",
      });
    }

    // Check valid status transitions
    if (
      status === "IN_PROGRESS" &&
      !["ASSIGNED", "REOPENED"].includes(task.status)
    ) {
      return res.status(400).json({
        message: "This task cannot be started in its current status.",
      });
    }

    if (status === "RESOLVED" && task.status !== "IN_PROGRESS") {
      return res.status(400).json({
        message: "Only tasks in progress can be marked as resolved.",
      });
    }

    const updatedTask = await db.orm.public.IssueReport.where({
      id,
    }).updateFirst({
      status,
      updatedAt: new Date(),
    });

    // Notify the student about maintenance progress
    await createNotification({
      userId: updatedTask.studentId,

      title:
        status === "IN_PROGRESS" ? "Maintenance Started" : "Issue Resolved",

      message:
        status === "IN_PROGRESS"
          ? `Maintenance staff has started working on "${updatedTask.title}".`
          : `Your reported issue "${updatedTask.title}" has been marked as resolved. Please check it.`,

      type: status === "IN_PROGRESS" ? "TASK_STARTED" : "TASK_RESOLVED",
    });

    return res.status(200).json({
      message: `Task marked as ${status}.`,
      task: updatedTask,
    });
  } catch (error) {
    console.error("Update task status error:", error);

    return res.status(500).json({
      message: "Failed to update task status.",
    });
  }
};
// STUDENT: CONFIRM OR REOPEN A RESOLVED REPORT
export const confirmReport = async (req, res) => {
  try {
    const { id } = req.params;
    const { decision } = req.body;

    if (!["CLOSED", "REOPENED"].includes(decision)) {
      return res.status(400).json({
        message: "Decision must be CLOSED or REOPENED.",
      });
    }

    const report = await db.orm.public.IssueReport.where({
      id,
      studentId: req.user.id,
    }).first();

    if (!report) {
      return res.status(404).json({
        message: "Report not found.",
      });
    }

    if (report.status !== "RESOLVED") {
      return res.status(400).json({
        message: "Only resolved reports can be confirmed or reopened.",
      });
    }

    const updatedReport = await db.orm.public.IssueReport.where({
      id,
    }).updateFirst({
      status: decision,
      updatedAt: new Date(),
    });

    // Notify maintenance staff about the student's decision
    if (updatedReport.assignedToId) {
      await createNotification({
        userId: updatedReport.assignedToId,

        title: decision === "CLOSED" ? "Issue Confirmed" : "Issue Reopened",

        message:
          decision === "CLOSED"
            ? `The student confirmed that "${updatedReport.title}" has been fixed.`
            : `The student reopened "${updatedReport.title}". Further maintenance is required.`,

        type: decision === "CLOSED" ? "REPORT_CLOSED" : "REPORT_REOPENED",
      });
    }

    return res.status(200).json({
      message:
        decision === "CLOSED"
          ? "Issue confirmed as fixed."
          : "Issue reopened successfully.",
      report: updatedReport,
    });
  } catch (error) {
    console.error("Confirm report error:", error);

    return res.status(500).json({
      message: "Failed to process report confirmation.",
    });
  }
};

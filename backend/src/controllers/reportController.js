import { db } from "../prisma/db.ts";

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

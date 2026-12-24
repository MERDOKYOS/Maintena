import express from "express";

import {
  createReport,
  getMyReports,
  getReportById,
  getAllReports,
  reviewReport,
  assignReport,
  getMyAssignedTasks,
  updateTaskStatus,
  confirmReport,
} from "../controllers/reportController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student submits an issue
router.post("/", protect, authorizeRoles("STUDENT"), createReport);

// Admin views all reports
router.get("/", protect, authorizeRoles("ADMIN"), getAllReports);

// Student views their reports
router.get("/my-reports", protect, authorizeRoles("STUDENT"), getMyReports);

// Maintenance staff views assigned tasks
router.get(
  "/my-tasks",
  protect,
  authorizeRoles("MAINTENANCE"),
  getMyAssignedTasks,
);

// Admin approves or rejects a report
router.patch("/:id/review", protect, authorizeRoles("ADMIN"), reviewReport);

// Admin assigns an approved report
router.patch("/:id/assign", protect, authorizeRoles("ADMIN"), assignReport);

// Maintenance staff updates task progress
router.patch(
  "/:id/task-status",
  protect,
  authorizeRoles("MAINTENANCE"),
  updateTaskStatus,
);

// Student confirms or reopens a resolved report
router.patch("/:id/confirm", protect, authorizeRoles("STUDENT"), confirmReport);

// Student views one of their reports
router.get("/:id", protect, authorizeRoles("STUDENT"), getReportById);

export default router;

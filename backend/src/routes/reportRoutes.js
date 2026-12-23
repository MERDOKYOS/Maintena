import express from "express";

import {
  createReport,
  getMyReports,
  getReportById,
  getAllReports,
} from "../controllers/reportController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Student submits an issue
router.post("/", protect, authorizeRoles("STUDENT"), createReport);

// Admin views all reports
router.get("/", protect, authorizeRoles("ADMIN"), getAllReports);

// Student views their reports
router.get("/my-reports", protect, authorizeRoles("STUDENT"), getMyReports);

// Student views one of their reports
router.get("/:id", protect, authorizeRoles("STUDENT"), getReportById);

export default router;

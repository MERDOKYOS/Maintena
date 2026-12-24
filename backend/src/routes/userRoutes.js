import express from "express";

import {
  getAllUsers,
  updateUserRole,
  updateAccountStatus,
} from "../controllers/userController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

const router = express.Router();

// Get all users
router.get("/", protect, authorizeRoles("ADMIN"), getAllUsers);

// Change a user's role
router.patch("/:id/role", protect, authorizeRoles("ADMIN"), updateUserRole);
// Activate or deactivate a user
router.patch(
  "/:id/status",
  protect,
  authorizeRoles("ADMIN"),
  updateAccountStatus,
);

export default router;

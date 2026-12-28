import express from "express";

import {
  getAllUsers,
  updateUserRole,
  updateAccountStatus,
} from "../controllers/userController.js";

import {
  getMyProfile,
  updateMyProfile,
} from "../controllers/profileController.js";

import { protect, authorizeRoles } from "../middleware/authMiddleware.js";

import { changePassword } from "../controllers/passwordController.js";

const router = express.Router();

router.get("/profile", protect, getMyProfile);
router.patch("/profile", protect, updateMyProfile);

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
router.patch("/change-password", protect, changePassword);

export default router;

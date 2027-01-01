import jwt from "jsonwebtoken";
import { databaseFingerprint, db } from "../prisma/db.ts";

// Check authentication
export const protect = async (req, res, next) => {
  try {
    const token = req.cookies.token;

    if (!token) {
      return res.status(401).json({
        message: "Not authenticated. Please log in.",
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await db.orm.public.User.where({ id: decoded.userId }).first();

    if (!user) {
      console.warn(
        "Authenticated user was not found in the configured database.",
        { databaseFingerprint },
      );

      return res.status(401).json({
        message: "User account not found.",
      });
    }

    if (user.accountStatus !== "ACTIVE") {
      return res.status(403).json({
        message: "Your account has been deactivated.",
      });
    }

    req.user = {
      id: user.id,
      role: user.role,
    };

    next();
  } catch (error) {
    console.error("Authentication error:", error);

    return res.status(401).json({
      message: "Invalid or expired token. Please log in again.",
    });
  }
};

// Check user role
export const authorizeRoles = (...allowedRoles) => {
  return (req, res, next) => {
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        message: "You do not have permission to perform this action.",
      });
    }

    next();
  };
};

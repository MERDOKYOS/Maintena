import { db } from "../prisma/db.ts";

// ADMIN: GET ALL USERS
export const getAllUsers = async (req, res) => {
  try {
    const { role } = req.query;

    const allowedRoles = ["STUDENT", "ADMIN", "MAINTENANCE"];

    // Validate role filter if supplied
    if (role && !allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Invalid user role.",
      });
    }

    let users = await db.orm.public.User.all();

    // Filter users by role when requested
    if (role) {
      users = users.filter((user) => user.role === role);
    }

    // Never return password hashes
    const safeUsers = users.map(({ passwordHash, ...user }) => user);

    return res.status(200).json({
      message: "Users retrieved successfully.",
      count: safeUsers.length,
      users: safeUsers,
    });
  } catch (error) {
    console.error("Get all users error:", error);

    return res.status(500).json({
      message: "Failed to retrieve users.",
    });
  }
};

// ADMIN: CHANGE A USER'S ROLE
export const updateUserRole = async (req, res) => {
  try {
    const { id } = req.params;
    const { role } = req.body;

    const allowedRoles = ["STUDENT", "ADMIN", "MAINTENANCE"];

    if (!allowedRoles.includes(role)) {
      return res.status(400).json({
        message: "Role must be STUDENT, ADMIN or MAINTENANCE.",
      });
    }

    // Prevent an administrator from changing their own role
    if (id === req.user.id) {
      return res.status(400).json({
        message: "You cannot change your own role.",
      });
    }

    // Check whether the user exists
    const existingUser = await db.orm.public.User.where({ id }).first();

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Prevent removing the last administrator
    if (existingUser.role === "ADMIN" && role !== "ADMIN") {
      const allUsers = await db.orm.public.User.all();

      const adminCount = allUsers.filter(
        (user) => user.role === "ADMIN",
      ).length;

      if (adminCount <= 1) {
        return res.status(400).json({
          message: "You cannot remove the last administrator.",
        });
      }
    }

    const updatedUser = await db.orm.public.User.where({ id }).updateFirst({
      role,
    });

    // Remove password hash from response
    const { passwordHash, ...safeUser } = updatedUser;

    return res.status(200).json({
      message: "User role updated successfully.",
      user: safeUser,
    });
  } catch (error) {
    console.error("Update user role error:", error);

    return res.status(500).json({
      message: "Failed to update user role.",
    });
  }
};
// ADMIN: ACTIVATE OR DEACTIVATE A USER ACCOUNT
export const updateAccountStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { accountStatus } = req.body;

    const allowedStatuses = ["ACTIVE", "INACTIVE"];

    if (!allowedStatuses.includes(accountStatus)) {
      return res.status(400).json({
        message: "Account status must be ACTIVE or INACTIVE.",
      });
    }

    // Prevent an administrator from deactivating themselves
    if (id === req.user.id && accountStatus === "INACTIVE") {
      return res.status(400).json({
        message: "You cannot deactivate your own account.",
      });
    }

    const existingUser = await db.orm.public.User.where({ id }).first();

    if (!existingUser) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    // Prevent deactivation of the last active administrator
    if (
      existingUser.role === "ADMIN" &&
      existingUser.accountStatus === "ACTIVE" &&
      accountStatus === "INACTIVE"
    ) {
      const allUsers = await db.orm.public.User.all();

      const activeAdminCount = allUsers.filter(
        (user) => user.role === "ADMIN" && user.accountStatus === "ACTIVE",
      ).length;

      if (activeAdminCount <= 1) {
        return res.status(400).json({
          message: "You cannot deactivate the last active administrator.",
        });
      }
    }

    const updatedUser = await db.orm.public.User.where({ id }).updateFirst({
      accountStatus,
    });

    const { passwordHash, ...safeUser } = updatedUser;

    return res.status(200).json({
      message: `User account ${accountStatus.toLowerCase()} successfully.`,
      user: safeUser,
    });
  } catch (error) {
    console.error("Update account status error:", error);

    return res.status(500).json({
      message: "Failed to update account status.",
    });
  }
};

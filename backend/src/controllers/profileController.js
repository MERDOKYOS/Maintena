import { db } from "../prisma/db.ts";

// GET /api/users/profile
export const getMyProfile = async (req, res) => {
  try {
    const user = await db.orm.public.User.where({ id: req.user.id }).first();

    if (!user) {
      return res.status(404).json({
        message: "User not found.",
      });
    }

    return res.status(200).json({
      message: "Profile retrieved successfully.",
      user: {
        id: user.id,
        fullName: user.fullName,
        email: user.email,
        phone: user.phone,
        profilePhoto: user.profilePhoto,
        role: user.role,
        accountStatus: user.accountStatus,
      },
    });
  } catch (error) {
    console.error("Get profile error:", error);

    return res.status(500).json({
      message: "Failed to retrieve profile.",
    });
  }
};

// PATCH /api/users/profile
export const updateMyProfile = async (req, res) => {
  try {
    const { fullName, phone, profilePhoto } = req.body;

    if (
      fullName === undefined &&
      phone === undefined &&
      profilePhoto === undefined
    ) {
      return res.status(400).json({
        message: "Provide at least one field to update.",
      });
    }

    const updates = {};

    if (fullName !== undefined) {
      if (typeof fullName !== "string" || !fullName.trim()) {
        return res.status(400).json({
          message: "Full name is required.",
        });
      }

      updates.fullName = fullName.trim();
    }

    if (phone !== undefined) {
      if (phone !== null && typeof phone !== "string") {
        return res.status(400).json({
          message: "Invalid phone number.",
        });
      }

      updates.phone = phone?.trim() || null;
    }

    if (profilePhoto !== undefined) {
      if (profilePhoto !== null && typeof profilePhoto !== "string") {
        return res.status(400).json({
          message: "Invalid profile photo.",
        });
      }

      updates.profilePhoto = profilePhoto;
    }

    const updatedUser = await db.orm.public.User.where({
      id: req.user.id,
    }).updateFirst(updates);

    return res.status(200).json({
      message: "Profile updated successfully.",
      user: {
        id: updatedUser.id,
        fullName: updatedUser.fullName,
        email: updatedUser.email,
        phone: updatedUser.phone,
        profilePhoto: updatedUser.profilePhoto,
        role: updatedUser.role,
        accountStatus: updatedUser.accountStatus,
      },
    });
  } catch (error) {
    console.error("Update profile error:", error);

    return res.status(500).json({
      message: "Failed to update profile.",
    });
  }
};

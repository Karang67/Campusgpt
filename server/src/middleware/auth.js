import jwt from "jsonwebtoken";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

/**
 * Roles hierarchy
 */
export const ROLES = {
  STUDENT: "student",
  FACULTY: "faculty",
  HOD: "hod",
  ADMIN: "admin",
  SUPER_ADMIN: "super_admin",
};

/**
 * Protect route — verifies JWT from Authorization header or cookie
 */
export const protect = async (req, res, next) => {
  try {
    let token;

    if (req.headers.authorization?.startsWith("Bearer ")) {
      token = req.headers.authorization.split(" ")[1];
    } else if (req.cookies?.accessToken) {
      token = req.cookies.accessToken;
    }

    if (!token) {
      return next(new AppError("Not authenticated. Please log in.", 401));
    }

    const decoded = jwt.verify(token, process.env.JWT_ACCESS_SECRET);

    // Fetch fresh user from DB so req.user always has latest dept/role
    const freshUser = await User.findById(decoded.id).select("-password -refreshToken -otp -otpExpiry -resetPasswordToken -resetPasswordExpiry").lean();
    if (!freshUser || freshUser.isActive === false) {
      return next(new AppError("User account not found or deactivated.", 401));
    }

    req.user = { ...decoded, ...freshUser, id: freshUser._id };
    next();
  } catch (err) {
    next(err);
  }
};

/**
 * Authorize specific roles
 * @param  {...string} roles
 */
export const authorize = (...roles) => {
  return (req, res, next) => {
    if (!req.user || !roles.includes(req.user.role)) {
      return next(
        new AppError(
          `Access denied. Requires one of: ${roles.join(", ")}`,
          403
        )
      );
    }
    next();
  };
};

/**
 * Super admin only middleware
 */
export const superAdminOnly = authorize(ROLES.SUPER_ADMIN);

/**
 * Admin or above middleware
 */
export const adminOrAbove = authorize(ROLES.ADMIN, ROLES.SUPER_ADMIN);

/**
 * HOD or above middleware
 */
export const hodOrAbove = authorize(ROLES.HOD, ROLES.ADMIN, ROLES.SUPER_ADMIN);

/**
 * Faculty or above middleware
 */
export const facultyOrAbove = authorize(
  ROLES.FACULTY,
  ROLES.HOD,
  ROLES.ADMIN,
  ROLES.SUPER_ADMIN
);

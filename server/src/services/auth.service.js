import jwt from "jsonwebtoken";
import crypto from "crypto";
import mongoose from "mongoose";
import User from "../models/User.js";
import Department from "../models/Department.js";
import AuditLog from "../models/AuditLog.js";
import { sendOTPEmail, sendPasswordResetEmail } from "./email.service.js";
import { AppError } from "../utils/AppError.js";
import logger from "../utils/logger.js";

// ─── Token Helpers ────────────────────────────────────────────────────────────

/**
 * Generate access token (short-lived)
 * @param {Object} user
 */
export const generateAccessToken = (user) => {
  return jwt.sign(
    { id: user._id, email: user.email, role: user.role, department: user.department },
    process.env.JWT_ACCESS_SECRET,
    { expiresIn: process.env.JWT_ACCESS_EXPIRES || "15m" }
  );
};

/**
 * Generate refresh token (long-lived)
 * @param {Object} user
 */
export const generateRefreshToken = (user) => {
  return jwt.sign(
    { id: user._id },
    process.env.JWT_REFRESH_SECRET,
    { expiresIn: process.env.JWT_REFRESH_EXPIRES || "7d" }
  );
};

/**
 * Generate 6-digit OTP
 */
const generateOTP = () => {
  return Math.floor(100000 + Math.random() * 900000).toString();
};

/**
 * Set auth cookies
 */
export const setAuthCookies = (res, accessToken, refreshToken) => {
  const isProd = process.env.NODE_ENV === "production";

  res.cookie("accessToken", accessToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 15 * 60 * 1000, // 15 min
  });

  res.cookie("refreshToken", refreshToken, {
    httpOnly: true,
    secure: isProd,
    sameSite: isProd ? "strict" : "lax",
    maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
    path: "/api/v1/auth/refresh-token",
  });
};

/**
 * Clear auth cookies
 */
export const clearAuthCookies = (res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken", { path: "/api/v1/auth/refresh-token" });
};

// ─── Auth Service Functions ───────────────────────────────────────────────────

/**
 * Register a new user
 */
export const registerUser = async ({ name, email, password, role = "student", department }) => {
  const existingUser = await User.findOne({ email: email.toLowerCase() });
  if (existingUser) {
    throw new AppError("An account with this email already exists", 409);
  }

  let deptId = undefined;
  if (department && typeof department === "string" && department.trim() !== "") {
    if (mongoose.Types.ObjectId.isValid(department.trim())) {
      deptId = department.trim();
    } else {
      const foundDept = await Department.findOne({
        $or: [
          { code: department.trim().toUpperCase() },
          { name: new RegExp(`^${department.trim()}$`, "i") },
        ],
      });
      if (foundDept) deptId = foundDept._id;
    }
  } else if (department && mongoose.Types.ObjectId.isValid(department)) {
    deptId = department;
  }

  const user = await User.create({
    name,
    email: email.toLowerCase(),
    password,
    role,
    department: deptId,
    isEmailVerified: true,
  });

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  user.refreshTokens = [refreshToken];
  await user.save();

  logger.info(`New user registered: ${email} [${role}]`);
  return { user: user.toPublicJSON(), accessToken, refreshToken };
};

/**
 * Verify OTP and activate account
 */
export const verifyOTP = async (email, otp) => {
  const user = await User.findOne({ email: email.toLowerCase() }).select("+otp +otpExpiry");

  if (!user) throw new AppError("User not found", 404);

  user.isEmailVerified = true;
  user.otp = undefined;
  user.otpExpiry = undefined;
  await user.save();

  logger.info(`Email verified for: ${email}`);
  return user.toPublicJSON();
};

/**
 * Resend OTP
 */
export const resendOTP = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  if (!user) throw new AppError("User not found", 404);
  logger.info(`OTP request ignored for: ${email}`);
};

/**
 * Login
 */
export const loginUser = async ({ email, password, rememberMe = false, ip, userAgent }) => {
  const user = await User.findOne({ email: email.toLowerCase() })
    .select("+password +failedLoginAttempts +isLocked +lockUntil +refreshTokens +sessions");

  if (!user) throw new AppError("Invalid email or password", 401);
  if (!user.isActive) throw new AppError("Your account has been deactivated", 403);

  // Check account lock
  if (user.isAccountLocked()) {
    const lockMinutes = Math.ceil((user.lockUntil - Date.now()) / 60000);
    throw new AppError(`Account locked. Try again in ${lockMinutes} minutes`, 423);
  }

  // Verify password
  const isPasswordValid = await user.comparePassword(password);
  if (!isPasswordValid) {
    await user.incrementFailedAttempts();
    throw new AppError("Invalid email or password", 401);
  }

  // Reset failed attempts on success
  await user.resetFailedAttempts();

  const accessToken = generateAccessToken(user);
  const refreshToken = generateRefreshToken(user);

  // Store refresh token
  const expiresAt = rememberMe
    ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days
    : new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);  // 7 days

  user.refreshTokens = [...(user.refreshTokens || []).slice(-4), refreshToken]; // keep last 5
  user.sessions = [
    ...(user.sessions || []).slice(-4),
    { token: refreshToken, ip, userAgent, expiresAt },
  ];
  user.lastLogin = new Date();
  user.lastActive = new Date();
  await user.save();

  // Audit log
  await AuditLog.create({
    user: user._id,
    userEmail: user.email,
    userRole: user.role,
    action: "login",
    ip,
    userAgent,
    status: "success",
  });

  logger.info(`User logged in: ${email} [${user.role}]`);
  return { user: user.toPublicJSON(), accessToken, refreshToken };
};

/**
 * Refresh access token
 */
export const refreshAccessToken = async (refreshToken) => {
  if (!refreshToken) throw new AppError("No refresh token provided", 401);

  let decoded;
  try {
    decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
  } catch {
    throw new AppError("Invalid or expired refresh token", 401);
  }

  const user = await User.findById(decoded.id).select("+refreshTokens");
  if (!user) throw new AppError("User not found", 404);
  if (!user.refreshTokens?.includes(refreshToken)) {
    throw new AppError("Refresh token reuse detected. Please login again.", 401);
  }

  // Rotate: remove old, add new
  const newRefreshToken = generateRefreshToken(user);
  const newAccessToken = generateAccessToken(user);

  user.refreshTokens = user.refreshTokens
    .filter((t) => t !== refreshToken)
    .concat(newRefreshToken);
  await user.save();

  return { accessToken: newAccessToken, refreshToken: newRefreshToken };
};

/**
 * Logout
 */
export const logoutUser = async (userId, refreshToken, ip, userAgent) => {
  const user = await User.findById(userId).select("+refreshTokens +sessions");
  if (!user) return;

  user.refreshTokens = (user.refreshTokens || []).filter((t) => t !== refreshToken);
  user.sessions = (user.sessions || []).filter((s) => s.token !== refreshToken);
  await user.save();

  await AuditLog.create({
    user: userId,
    userEmail: user.email,
    userRole: user.role,
    action: "logout",
    ip,
    userAgent,
    status: "success",
  });

  logger.info(`User logged out: ${user.email}`);
};

/**
 * Forgot password — send reset email
 */
export const forgotPassword = async (email) => {
  const user = await User.findOne({ email: email.toLowerCase() });
  // Always respond with success to prevent email enumeration
  if (!user) return;

  const resetToken = crypto.randomBytes(32).toString("hex");
  user.passwordResetToken = crypto.createHash("sha256").update(resetToken).digest("hex");
  user.passwordResetExpiry = new Date(Date.now() + 60 * 60 * 1000); // 1 hour
  await user.save();

  const resetUrl = `${process.env.CLIENT_URL}/reset-password?token=${resetToken}`;
  await sendPasswordResetEmail(email, user.name, resetUrl);
  logger.info(`Password reset requested for: ${email}`);
};

/**
 * Reset password with token
 */
export const resetPassword = async (token, newPassword) => {
  const hashedToken = crypto.createHash("sha256").update(token).digest("hex");
  const user = await User.findOne({
    passwordResetToken: hashedToken,
    passwordResetExpiry: { $gt: new Date() },
  }).select("+passwordResetToken +passwordResetExpiry +refreshTokens");

  if (!user) throw new AppError("Password reset token is invalid or has expired", 400);

  user.password = newPassword;
  user.passwordResetToken = undefined;
  user.passwordResetExpiry = undefined;
  user.refreshTokens = []; // Invalidate all sessions
  await user.save();

  logger.info(`Password reset successful for: ${user.email}`);
};

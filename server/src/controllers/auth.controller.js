import {
  registerUser,
  verifyOTP as verifyOTPService,
  resendOTP as resendOTPService,
  loginUser,
  refreshAccessToken,
  logoutUser,
  forgotPassword as forgotPasswordService,
  resetPassword as resetPasswordService,
  generateAccessToken,
  generateRefreshToken,
  setAuthCookies,
  clearAuthCookies,
} from "../services/auth.service.js";
import User from "../models/User.js";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";

// POST /api/v1/auth/register
export const register = asyncHandler(async (req, res) => {
  const { user, accessToken, refreshToken } = await registerUser(req.body);
  setAuthCookies(res, accessToken, refreshToken);
  res.status(201).json({
    success: true,
    message: "Registration successful",
    data: { user, accessToken },
  });
});

// POST /api/v1/auth/verify-otp
export const verifyOTP = asyncHandler(async (req, res) => {
  const { email, otp } = req.body;
  const user = await verifyOTPService(email, otp);
  res.status(200).json({
    success: true,
    message: "Email verified successfully. You can now log in.",
    data: { user },
  });
});

// POST /api/v1/auth/resend-otp
export const resendOTP = asyncHandler(async (req, res) => {
  const { email } = req.body;
  if (!email) throw new AppError("Email is required", 400);
  await resendOTPService(email);
  res.status(200).json({
    success: true,
    message: "OTP resent successfully. Check your email.",
  });
});

// POST /api/v1/auth/login
export const login = asyncHandler(async (req, res) => {
  const { email, password, rememberMe } = req.body;
  const { user, accessToken, refreshToken } = await loginUser({
    email,
    password,
    rememberMe,
    ip: req.ip,
    userAgent: req.headers["user-agent"],
  });

  setAuthCookies(res, accessToken, refreshToken);

  res.status(200).json({
    success: true,
    message: "Login successful",
    data: { user, accessToken },
  });
});

// POST /api/v1/auth/refresh-token
export const refreshToken = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  const { accessToken, refreshToken: newRefreshToken } = await refreshAccessToken(token);

  setAuthCookies(res, accessToken, newRefreshToken);

  res.status(200).json({
    success: true,
    data: { accessToken },
  });
});

// POST /api/v1/auth/logout
export const logout = asyncHandler(async (req, res) => {
  const token = req.cookies?.refreshToken || req.body?.refreshToken;
  await logoutUser(req.user.id, token, req.ip, req.headers["user-agent"]);

  clearAuthCookies(res);

  res.status(200).json({
    success: true,
    message: "Logged out successfully",
  });
});

// POST /api/v1/auth/forgot-password
export const forgotPassword = asyncHandler(async (req, res) => {
  await forgotPasswordService(req.body.email);
  // Always return 200 to prevent email enumeration
  res.status(200).json({
    success: true,
    message: "If an account with that email exists, a password reset link has been sent.",
  });
});

// POST /api/v1/auth/reset-password
export const resetPassword = asyncHandler(async (req, res) => {
  const { token, password } = req.body;
  await resetPasswordService(token, password);
  res.status(200).json({
    success: true,
    message: "Password reset successful. You can now log in.",
  });
});

// GET /api/v1/auth/me
export const getMe = asyncHandler(async (req, res) => {
  const user = await User.findById(req.user.id).populate("department", "name code color");
  if (!user) throw new AppError("User not found", 404);

  res.status(200).json({
    success: true,
    data: { user: user.toPublicJSON() },
  });
});

// PUT /api/v1/auth/me
export const updateMe = asyncHandler(async (req, res) => {
  const allowedFields = ["name", "phone", "avatar", "preferences"];
  const updates = {};
  allowedFields.forEach((field) => {
    if (req.body[field] !== undefined) updates[field] = req.body[field];
  });

  const user = await User.findByIdAndUpdate(req.user.id, updates, {
    new: true,
    runValidators: true,
  }).populate("department", "name code color");

  res.status(200).json({
    success: true,
    message: "Profile updated successfully",
    data: { user: user.toPublicJSON() },
  });
});

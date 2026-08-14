import { asyncHandler } from "../utils/asyncHandler.js";
import User from "../models/User.js";
import AuditLog from "../models/AuditLog.js";
import { AppError } from "../utils/AppError.js";

export const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, department, search, isActive } = req.query;
  const query = {};
  if (role) query.role = role;
  if (department) query.department = department;
  if (isActive !== undefined) query.isActive = isActive === "true";
  if (search) query.$or = [
    { name: { $regex: search, $options: "i" } },
    { email: { $regex: search, $options: "i" } },
  ];

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(query).populate("department", "name code").skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);

  res.json({ success: true, data: { users, total, page: parseInt(page), totalPages: Math.ceil(total / limit) } });
});

export const getUserById = asyncHandler(async (req, res) => {
  const user = await User.findById(req.params.id).populate("department", "name code color");
  if (!user) throw new AppError("User not found", 404);
  res.json({ success: true, data: { user: user.toPublicJSON() } });
});

export const createUser = asyncHandler(async (req, res) => {
  const user = await User.create({ ...req.body, isEmailVerified: true });
  res.status(201).json({ success: true, data: { user: user.toPublicJSON() } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!user) throw new AppError("User not found", 404);
  res.json({ success: true, data: { user: user.toPublicJSON() } });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) throw new AppError("User not found", 404);

  if (req.user?.id === req.params.id || req.user?._id?.toString() === req.params.id) {
    throw new AppError("You cannot delete your own account", 400);
  }

  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "User deleted successfully" });
});

export const changeUserRole = asyncHandler(async (req, res) => {
  const { role } = req.body;
  const user = await User.findByIdAndUpdate(req.params.id, { role }, { new: true });
  if (!user) throw new AppError("User not found", 404);
  await AuditLog.create({ user: req.user.id, userEmail: req.user.email, userRole: req.user.role, action: "role_change", resource: "User", resourceId: user._id, details: { newRole: role } });
  res.json({ success: true, data: { user: user.toPublicJSON() } });
});

export const getUserActivity = asyncHandler(async (req, res) => {
  const logs = await AuditLog.find({ user: req.params.id }).sort({ createdAt: -1 }).limit(50);
  res.json({ success: true, data: { logs } });
});

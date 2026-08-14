import mongoose from "mongoose";
import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import User from "../models/User.js";
import Document from "../models/Document.js";
import AuditLog from "../models/AuditLog.js";
import Notification from "../models/Notification.js";
import Department from "../models/Department.js";
import { broadcast, emitToRole } from "../socket/index.js";

export const getDashboardStats = asyncHandler(async (req, res) => {
  const [totalUsers, activeUsers, pendingDocs, totalDocs, recentActivity] = await Promise.all([
    User.countDocuments(),
    User.countDocuments({ isActive: true }),
    Document.countDocuments({ status: "pending", isDeleted: false }),
    Document.countDocuments({ isDeleted: false }),
    AuditLog.find().populate("user", "name email role").sort({ createdAt: -1 }).limit(10).lean(),
  ]);
  res.json({ success: true, data: { totalUsers, activeUsers, pendingDocs, totalDocs, recentActivity } });
});

export const getAllUsers = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, role, search } = req.query;
  const query = {};
  if (role) query.role = role;
  if (search) query.$or = [{ name: { $regex: search, $options: "i" } }, { email: { $regex: search, $options: "i" } }];
  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [users, total] = await Promise.all([
    User.find(query).populate("department", "name code").skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 }),
    User.countDocuments(query),
  ]);
  res.json({ success: true, data: { users: users.map((u) => u.toPublicJSON ? u.toPublicJSON() : u), total } });
});

export const createUser = asyncHandler(async (req, res) => {
  const { name, email, password, role, department } = req.body;
  if (!name || !email) throw new AppError("Name and Email are required", 400);

  const existing = await User.findOne({ email: email.toLowerCase() });
  if (existing) throw new AppError("Email is already registered", 400);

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
    password: password || "password123",
    role: role || "student",
    department: deptId,
    isEmailVerified: true,
    isActive: true,
  });

  res.status(201).json({ success: true, data: { user: user.toPublicJSON() } });
});

export const updateUser = asyncHandler(async (req, res) => {
  const user = await User.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: { user: user.toPublicJSON() } });
});

export const deleteUser = asyncHandler(async (req, res) => {
  const targetUser = await User.findById(req.params.id);
  if (!targetUser) throw new AppError("User not found", 404);

  const currentUserId = (req.user?.id || req.user?._id || "").toString();
  const targetUserId = (req.params.id || "").toString();

  if (currentUserId && currentUserId === targetUserId) {
    throw new AppError("You cannot delete your own account", 400);
  }

  await User.findByIdAndDelete(req.params.id);
  res.json({ success: true, message: "User deleted successfully" });
});

export const getAllDocuments = asyncHandler(async (req, res) => {
  const documents = await Document.find({ isDeleted: false })
    .populate("uploadedBy", "name email").populate("department", "name").sort({ createdAt: -1 }).limit(100);
  res.json({ success: true, data: { documents } });
});

export const getSystemSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { settings: { maintenanceMode: false, allowRegistration: true } } });
});

export const updateSystemSettings = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "Settings updated" });
});

export const sendAnnouncement = asyncHandler(async (req, res) => {
  const { title, message, targetRoles = [] } = req.body;
  // Broadcast via Socket.io
  if (targetRoles.length > 0) {
    targetRoles.forEach((role) => emitToRole(role, "announcement", { title, message }));
  } else {
    broadcast("announcement", { title, message });
  }
  res.json({ success: true, message: "Announcement sent" });
});

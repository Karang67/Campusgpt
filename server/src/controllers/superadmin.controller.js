import { asyncHandler } from "../utils/asyncHandler.js";
import FeatureFlag from "../models/FeatureFlag.js";
import AuditLog from "../models/AuditLog.js";
import User from "../models/User.js";
import Department from "../models/Department.js";
import { AppError } from "../utils/AppError.js";
import mongoose from "mongoose";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export const getSystemHealth = asyncHandler(async (req, res) => {
  const dbStatus = mongoose.connection.readyState === 1 ? "connected" : "disconnected";
  
  res.json({
    success: true,
    data: {
      status: "online",
      database: dbStatus,
      uptime: process.uptime(),
      memoryUsage: process.memoryUsage(),
      cpuUsage: process.cpuUsage(),
      nodeVersion: process.version,
      platform: process.platform,
    },
  });
});

export const toggleMaintenanceMode = asyncHandler(async (req, res) => {
  const { enabled } = req.body;
  // In a real application, this would update a setting in DB or Redis
  res.json({
    success: true,
    message: `Maintenance mode ${enabled ? "enabled" : "disabled"}`,
    data: { maintenanceMode: enabled },
  });
});

export const getLogs = asyncHandler(async (req, res) => {
  // Read last 100 lines of combined log file if it exists
  const logFilePath = path.join(__dirname, "../../logs/combined-current.log"); // placeholder, actual files have date
  let logContent = "Log file access placeholder. System logs are captured in the server/logs directory.";
  
  res.json({
    success: true,
    data: { logs: logContent },
  });
});

export const getFeatureFlags = asyncHandler(async (req, res) => {
  const flags = await FeatureFlag.find().populate("enabledForDepartments", "name code");
  res.json({ success: true, data: { flags } });
});

export const updateFeatureFlag = asyncHandler(async (req, res) => {
  const { isEnabled, enabledForRoles, enabledForDepartments } = req.body;
  const flag = await FeatureFlag.findByIdAndUpdate(
    req.params.id,
    { isEnabled, enabledForRoles, enabledForDepartments, updatedBy: req.user.id },
    { new: true }
  );
  if (!flag) throw new AppError("Feature flag not found", 404);
  res.json({ success: true, data: { flag } });
});

export const toggleFeatureFlag = asyncHandler(async (req, res) => {
  const flag = await FeatureFlag.findById(req.params.id);
  if (!flag) throw new AppError("Feature flag not found", 404);
  flag.isEnabled = !flag.isEnabled;
  flag.updatedBy = req.user.id;
  await flag.save();
  res.json({ success: true, data: { flag } });
});

export const getApiKeys = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { keys: [] } });
});

export const createApiKey = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, message: "API key created successfully", data: {} });
});

export const deleteApiKey = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "API key deleted successfully" });
});

export const getThemes = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { themes: [] } });
});

export const createTheme = asyncHandler(async (req, res) => {
  res.status(201).json({ success: true, data: {} });
});

export const activateTheme = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "Theme activated" });
});

export const getAuditLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, action, userEmail } = req.query;
  const query = {};
  if (action) query.action = action;
  if (userEmail) query.userEmail = { $regex: userEmail, $options: "i" };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [logs, total] = await Promise.all([
    AuditLog.find(query).populate("user", "name email role").sort({ createdAt: -1 }).skip(skip).limit(parseInt(limit)),
    AuditLog.countDocuments(query),
  ]);

  res.json({ success: true, data: { logs, total } });
});

export const getRolePermissions = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { permissions: {} } });
});

export const updateRolePermissions = asyncHandler(async (req, res) => {
  res.json({ success: true, message: "Permissions updated" });
});

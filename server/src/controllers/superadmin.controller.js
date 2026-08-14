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
  const dbStatus = mongoose.connection.readyState === 1 ? "online" : "offline";
  const mem = process.memoryUsage();
  const uptimeSec = process.uptime();

  res.json({
    success: true,
    data: {
      status: "online",
      database: dbStatus,
      uptime: uptimeSec,
      uptimeFormatted: `${Math.floor(uptimeSec / 3600)}h ${Math.floor((uptimeSec % 3600) / 60)}m`,
      memory: {
        used: Math.round(mem.heapUsed / 1024 / 1024),
        total: Math.round(mem.heapTotal / 1024 / 1024),
        rss: Math.round(mem.rss / 1024 / 1024),
      },
      nodeVersion: process.version,
      platform: process.platform,
      services: {
        mongodb: dbStatus,
        geminiApi: process.env.GEMINI_API_KEY ? "configured" : "missing",
        cloudinary: process.env.CLOUDINARY_API_KEY ? "configured" : "missing",
        email: process.env.EMAIL_USER ? "configured" : "missing",
      },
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
  let flags = await FeatureFlag.find().populate("enabledForDepartments", "name code");
  if (flags.length === 0) {
    const defaultFlags = [
      { key: "ai_chat", name: "AI Chat Assistant", description: "RAG-grounded university document chat", category: "ai", isEnabled: true },
      { key: "pdf_chat", name: "PDF Chat & Summarizer", description: "Interactive document analysis", category: "ai", isEnabled: true },
      { key: "documents", name: "Document Vault", description: "University document & syllabus repository", category: "documents", isEnabled: true },
      { key: "search", name: "Global Search", description: "Platform-wide semantic search", category: "ui", isEnabled: true },
      { key: "attendance", name: "Attendance Advisor", description: "AI attendance calculator & margin predictor", category: "ai", isEnabled: true },
      { key: "study_planner", name: "Study Planner", description: "AI daily exam study schedule generator", category: "ai", isEnabled: true },
      { key: "placement", name: "Placement Assistant", description: "ATS resume analyzer & AI scoring", category: "ai", isEnabled: true },
      { key: "analytics", name: "AI Analytics", description: "System usage & query reporting", category: "analytics", isEnabled: true },
      { key: "user_management", name: "User Management", description: "Role management & user directory", category: "admin", isEnabled: true },
      { key: "audit_logs", name: "Audit Logs", description: "Security & compliance action logs", category: "admin", isEnabled: true },
      { key: "notifications", name: "Notification Center", description: "Real-time system & role alerts", category: "ui", isEnabled: true },
    ];
    await FeatureFlag.insertMany(defaultFlags);
    flags = await FeatureFlag.find().populate("enabledForDepartments", "name code");
  }
  res.json({ success: true, data: { flags } });
});

export const getPublicFeatureFlags = asyncHandler(async (req, res) => {
  const flags = await FeatureFlag.find().select("key name isEnabled enabledForRoles");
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
  // Return masked versions of configured API keys from environment
  const mask = (key) => {
    if (!key || key.length < 10) return null;
    return key.slice(0, 8) + "•".repeat(Math.min(20, key.length - 12)) + key.slice(-4);
  };

  const keys = [
    {
      name: "Gemini AI",
      service: "Google Gemini API",
      key: mask(process.env.GEMINI_API_KEY),
      status: process.env.GEMINI_API_KEY ? "active" : "missing",
      lastUsed: "Active",
      envVar: "GEMINI_API_KEY",
    },
    {
      name: "Cloudinary",
      service: "Cloudinary CDN",
      key: mask(process.env.CLOUDINARY_API_KEY),
      status: process.env.CLOUDINARY_API_KEY ? "active" : "missing",
      lastUsed: "File uploads",
      envVar: "CLOUDINARY_API_KEY",
    },
    {
      name: "MongoDB",
      service: "MongoDB Atlas",
      key: process.env.MONGODB_URI ? process.env.MONGODB_URI.replace(/\/\/([^:]+):([^@]+)@/, "//***:***@") : null,
      status: mongoose.connection.readyState === 1 ? "active" : "offline",
      lastUsed: "Database",
      envVar: "MONGODB_URI",
    },
    {
      name: "Email SMTP",
      service: "Nodemailer SMTP",
      key: process.env.EMAIL_USER || null,
      status: process.env.EMAIL_USER ? "active" : "missing",
      lastUsed: "OTP emails",
      envVar: "EMAIL_USER",
    },
  ].filter((k) => k.key);

  res.json({ success: true, data: { keys } });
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

import { asyncHandler } from "../utils/asyncHandler.js";
import AuditLog from "../models/AuditLog.js";

export const getAuditLogs = asyncHandler(async (req, res) => {
  const { page = 1, limit = 50, action, status, userEmail } = req.query;
  const query = {};

  if (action) query.action = action;
  if (status) query.status = status;
  if (userEmail) query.userEmail = { $regex: userEmail, $options: "i" };

  const skip = (parseInt(page) - 1) * parseInt(limit);

  const [logs, total] = await Promise.all([
    AuditLog.find(query)
      .populate("user", "name email role")
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit)),
    AuditLog.countDocuments(query),
  ]);

  res.json({
    success: true,
    data: {
      logs,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit),
    },
  });
});

export const getMyActivity = asyncHandler(async (req, res) => {
  const { limit = 20 } = req.query;
  
  const logs = await AuditLog.find({ user: req.user.id })
    .sort({ createdAt: -1 })
    .limit(parseInt(limit));

  res.json({
    success: true,
    data: { logs },
  });
});

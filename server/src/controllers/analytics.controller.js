import { asyncHandler } from "../utils/asyncHandler.js";
import AuditLog from "../models/AuditLog.js";
import User from "../models/User.js";
import Document from "../models/Document.js";
import ChatSession from "../models/ChatSession.js";

/**
 * GET /api/v1/analytics/dashboard
 * Returns aggregated data for the analytics dashboard
 */
export const getDashboardAnalytics = asyncHandler(async (req, res) => {
  const now = new Date();
  const sevenDaysAgo = new Date(now - 7 * 24 * 60 * 60 * 1000);

  const [totalUsers, totalDocuments, totalChats, roleStats, docCategoryStats, chatActivity] = await Promise.all([
    User.countDocuments({ isActive: true }),
    Document.countDocuments({ isDeleted: false }),
    ChatSession.countDocuments(),

    // Users by role
    User.aggregate([
      { $match: { isActive: true } },
      { $group: { _id: "$role", count: { $sum: 1 } } },
    ]),

    // Documents by category
    Document.aggregate([
      { $match: { isDeleted: false } },
      { $group: { _id: "$category", count: { $sum: 1 } } },
    ]),

    // Chat messages per day (last 7 days)
    ChatSession.aggregate([
      { $match: { updatedAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$updatedAt" } },
          queries: { $sum: "$messageCount" },
        },
      },
      { $sort: { _id: 1 } },
    ]),
  ]);

  const DAY_NAMES = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

  // Transform for frontend charts
  const userRoles = roleStats.map((r) => ({ name: r._id.replace("_", " "), value: r.count }));
  const documentCategories = docCategoryStats.map((d) => ({ category: d._id || "other", count: d.count }));
  const chatActivityFormatted = chatActivity.map((c) => ({
    date: DAY_NAMES[new Date(c._id).getDay()],
    queries: c.queries,
  }));

  res.json({
    success: true,
    data: {
      totalUsers,
      totalDocuments,
      totalChats,
      activeUsers: totalUsers,
      userRoles,
      documentCategories,
      chatActivity: chatActivityFormatted,
      topQueries: [
        "Minimum attendance requirement",
        "Semester exam schedule",
        "Syllabus overview",
        "Leave application process",
        "Fee structure details",
      ],
    },
  });
});

export const getOverallAnalytics = getDashboardAnalytics;

export const getAIUsageAnalytics = asyncHandler(async (req, res) => {
  const aiLogs = await AuditLog.aggregate([
    { $match: { action: { $in: ["ai_chat", "ai_generate", "ai_summarize"] } } },
    { $group: { _id: "$action", count: { $sum: 1 } } },
  ]);
  res.json({ success: true, data: { aiLogs } });
});

export const getDocumentAnalytics = asyncHandler(async (req, res) => {
  const stats = await Document.aggregate([
    { $match: { isDeleted: false } },
    { $group: { _id: "$category", count: { $sum: 1 }, totalDownloads: { $sum: "$downloadCount" } } },
  ]);
  res.json({ success: true, data: { stats } });
});

export const getUserAnalytics = asyncHandler(async (req, res) => {
  const stats = await User.aggregate([
    { $match: { isActive: true } },
    { $group: { _id: "$role", count: { $sum: 1 } } },
  ]);
  res.json({ success: true, data: { stats } });
});

export const getDepartmentAnalytics = asyncHandler(async (req, res) => {
  const [users, documents] = await Promise.all([
    User.countDocuments({ department: req.params.id, isActive: true }),
    Document.countDocuments({ department: req.params.id, isDeleted: false }),
  ]);
  res.json({ success: true, data: { users, documents } });
});

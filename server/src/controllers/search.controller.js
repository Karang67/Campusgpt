import { asyncHandler } from "../utils/asyncHandler.js";
import Document from "../models/Document.js";
import User from "../models/User.js";
import { AppError } from "../utils/AppError.js";

export const search = asyncHandler(async (req, res) => {
  const { q, category, department, type, page = 1, limit = 20 } = req.query;
  if (!q) throw new AppError("Search query is required", 400);

  const query = { isDeleted: false, status: "approved" };

  if (category) query.category = category;
  if (department) query.department = department;
  if (type) query.type = type;

  // Search across title, description, and tags
  query.$or = [
    { title: { $regex: q, $options: "i" } },
    { description: { $regex: q, $options: "i" } },
    { tags: { $regex: q, $options: "i" } },
  ];

  const skip = (parseInt(page) - 1) * parseInt(limit);
  
  const [results, total] = await Promise.all([
    Document.find(query)
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(parseInt(limit))
      .populate("uploadedBy", "name email")
      .populate("department", "name code"),
    Document.countDocuments(query)
  ]);

  res.json({
    success: true,
    data: {
      results,
      total,
      page: parseInt(page),
      totalPages: Math.ceil(total / limit)
    }
  });
});

export const getSearchSuggestions = asyncHandler(async (req, res) => {
  const { q } = req.query;
  if (!q) return res.json({ success: true, data: { suggestions: [] } });

  // Return top 5 matching document titles
  const documents = await Document.find(
    { title: { $regex: q, $options: "i" }, isDeleted: false, status: "approved" },
    { title: 1 }
  ).limit(5);

  const suggestions = documents.map(d => d.title);
  res.json({ success: true, data: { suggestions } });
});

export const getTrendingSearches = asyncHandler(async (req, res) => {
  // Return some default trending search terms based on document download/view stats
  const docs = await Document.find({ isDeleted: false, status: "approved" })
    .sort({ viewCount: -1 })
    .limit(5)
    .select("title");
  
  const trending = docs.map(d => d.title);
  res.json({ success: true, data: { trending } });
});

import { Router } from "express";
import { protect, facultyOrAbove, adminOrAbove } from "../middleware/auth.js";
import {
  getDashboardAnalytics, getOverallAnalytics, getAIUsageAnalytics, getDocumentAnalytics,
  getUserAnalytics, getDepartmentAnalytics,
} from "../controllers/analytics.controller.js";

const router = Router();
router.use(protect);

router.get("/dashboard", getDashboardAnalytics);  // used by AIAnalytics.jsx
router.get("/overview", adminOrAbove, getOverallAnalytics);
router.get("/ai-usage", facultyOrAbove, getAIUsageAnalytics);
router.get("/documents", facultyOrAbove, getDocumentAnalytics);
router.get("/users", adminOrAbove, getUserAnalytics);
router.get("/activity", protect, getOverallAnalytics);
router.get("/department/:id", protect, getDepartmentAnalytics);

export default router;


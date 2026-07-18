import { Router } from "express";
import { protect, hodOrAbove } from "../middleware/auth.js";
import {
  getDashboardStats,
  getFacultyList,
  addFaculty,
  updateFaculty,
  removeFaculty,
  getStudentList,
  getStudentProfile,
  getAcademicsData,
  createCourse,
  updateCourse,
  createSubject,
  updateSubject,
  createOrUpdateTimetable,
  createNotice,
  getAIKnowledgeStatus,
  reindexCollection,
  getAIAnalytics,
  generateReport,
  getSettings,
  updateSettings,
  getDepartmentAuditLogs,
} from "../controllers/hod.controller.js";

const router = Router();

// Protect all routes under this file, requiring at least HOD permission hierarchy
router.use(protect, hodOrAbove);

// Dashboard
router.get("/dashboard-stats", getDashboardStats);

// Faculty Management
router.get("/faculty", getFacultyList);
router.post("/faculty", addFaculty);
router.put("/faculty/:id", updateFaculty);
router.delete("/faculty/:id", removeFaculty);

// Student Management
router.get("/students", getStudentList);
router.get("/students/:id", getStudentProfile);

// Academics Management
router.get("/academics", getAcademicsData);
router.post("/academics/courses", createCourse);
router.put("/academics/courses/:id", updateCourse);
router.post("/academics/subjects", createSubject);
router.put("/academics/subjects/:id", updateSubject);
router.post("/academics/timetable", createOrUpdateTimetable);
router.post("/academics/notices", createNotice);

// AI & Vector DB Management
router.get("/vector-status", getAIKnowledgeStatus);
router.post("/reindex", reindexCollection);

// AI & Usage Analytics
router.get("/analytics/ai", getAIAnalytics);

// Report Generator
router.get("/reports", generateReport);

// Settings
router.get("/settings", getSettings);
router.put("/settings", updateSettings);

// Audit logs
router.get("/audit-logs", getDepartmentAuditLogs);

export default router;

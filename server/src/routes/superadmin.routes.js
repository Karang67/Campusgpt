import { Router } from "express";
import { protect, superAdminOnly } from "../middleware/auth.js";
import {
  getSystemHealth, getFeatureFlags, getPublicFeatureFlags, updateFeatureFlag, toggleFeatureFlag,
  getApiKeys, createApiKey, deleteApiKey,
  getThemes, createTheme, activateTheme,
  getAuditLogs, getLogs, toggleMaintenanceMode,
  getRolePermissions, updateRolePermissions,
} from "../controllers/superadmin.controller.js";

const router = Router();

// Public / Authenticated feature flag status
router.get("/public-features", protect, getPublicFeatureFlags);

router.use(protect, superAdminOnly);

// System
router.get("/health", getSystemHealth);
router.post("/maintenance", toggleMaintenanceMode);
router.get("/logs", getLogs);

// Feature flags
router.get("/features", getFeatureFlags);
router.put("/features/:id", updateFeatureFlag);
router.patch("/features/:id/toggle", toggleFeatureFlag);

// API Keys
router.get("/api-keys", getApiKeys);
router.post("/api-keys", createApiKey);
router.delete("/api-keys/:id", deleteApiKey);

// Themes
router.get("/themes", getThemes);
router.post("/themes", createTheme);
router.patch("/themes/:id/activate", activateTheme);

// Audit
router.get("/audit", getAuditLogs);

// Roles & Permissions
router.get("/permissions", getRolePermissions);
router.put("/permissions/:role", updateRolePermissions);

export default router;

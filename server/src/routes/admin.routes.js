import { Router } from "express";
import { protect, adminOrAbove } from "../middleware/auth.js";
import {
  getDashboardStats, getAllUsers, createUser, updateUser, deleteUser,
  getAllDocuments, getSystemSettings, updateSystemSettings,
  sendAnnouncement,
} from "../controllers/admin.controller.js";

const router = Router();
router.use(protect, adminOrAbove);

router.get("/dashboard", getDashboardStats);
router.get("/stats", getDashboardStats);  // alias used by frontend adminApi.getStats()
router.get("/users", getAllUsers);
router.post("/users", createUser);
router.put("/users/:id", updateUser);
router.delete("/users/:id", deleteUser);
router.get("/documents", getAllDocuments);
router.get("/settings", getSystemSettings);
router.put("/settings", updateSystemSettings);
router.post("/announce", sendAnnouncement);

export default router;

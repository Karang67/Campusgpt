import { Router } from "express";
import { protect, adminOrAbove } from "../middleware/auth.js";
import { getAuditLogs, getMyActivity } from "../controllers/audit.controller.js";

const router = Router();
router.use(protect);

router.get("/", adminOrAbove, getAuditLogs);
router.get("/me", getMyActivity);

export default router;

import { Router } from "express";
import { protect, adminOrAbove, hodOrAbove } from "../middleware/auth.js";
import {
  getAllDepartments, getDepartmentById, createDepartment,
  updateDepartment, deleteDepartment, getDepartmentStats,
} from "../controllers/department.controller.js";

const router = Router();

router.get("/", protect, getAllDepartments);
router.get("/:id", protect, getDepartmentById);
router.get("/:id/stats", protect, hodOrAbove, getDepartmentStats);
router.post("/", protect, adminOrAbove, createDepartment);
router.put("/:id", protect, adminOrAbove, updateDepartment);
router.delete("/:id", protect, adminOrAbove, deleteDepartment);

export default router;

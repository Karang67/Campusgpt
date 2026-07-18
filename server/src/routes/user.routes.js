import { Router } from "express";
import { protect, adminOrAbove, hodOrAbove } from "../middleware/auth.js";
import {
  getAllUsers, getUserById, createUser, updateUser, deleteUser,
  changeUserRole, getUserActivity,
} from "../controllers/user.controller.js";

const router = Router();

router.use(protect);

router.route("/")
  .get(adminOrAbove, getAllUsers)
  .post(adminOrAbove, createUser);

router.route("/:id")
  .get(adminOrAbove, getUserById)
  .put(adminOrAbove, updateUser)
  .delete(adminOrAbove, deleteUser);

router.patch("/:id/role", adminOrAbove, changeUserRole);
router.get("/:id/activity", protect, getUserActivity);

export default router;

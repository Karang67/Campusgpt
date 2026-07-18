import { asyncHandler } from "../utils/asyncHandler.js";
import Department from "../models/Department.js";
import { AppError } from "../utils/AppError.js";

export const getAllDepartments = asyncHandler(async (req, res) => {
  const departments = await Department.find({ isActive: true }).populate("hod", "name email").sort({ name: 1 });
  res.json({ success: true, data: { departments } });
});

export const getDepartmentById = asyncHandler(async (req, res) => {
  const dept = await Department.findById(req.params.id).populate("hod", "name email").populate("faculty", "name email");
  if (!dept) throw new AppError("Department not found", 404);
  res.json({ success: true, data: { department: dept } });
});

export const createDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.create(req.body);
  res.status(201).json({ success: true, data: { department: dept } });
});

export const updateDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByIdAndUpdate(req.params.id, req.body, { new: true, runValidators: true });
  if (!dept) throw new AppError("Department not found", 404);
  res.json({ success: true, data: { department: dept } });
});

export const deleteDepartment = asyncHandler(async (req, res) => {
  const dept = await Department.findByIdAndUpdate(req.params.id, { isActive: false });
  if (!dept) throw new AppError("Department not found", 404);
  res.json({ success: true, message: "Department deactivated" });
});

export const getDepartmentStats = asyncHandler(async (req, res) => {
  // Will be populated fully in analytics phase
  res.json({ success: true, data: { stats: {} } });
});

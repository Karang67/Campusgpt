import mongoose from "mongoose";

const featureFlagSchema = new mongoose.Schema(
  {
    key: { type: String, required: true, unique: true, trim: true },
    name: { type: String, required: true },
    description: { type: String },
    isEnabled: { type: Boolean, default: true },
    // If null/empty, applies to all roles. Otherwise only to listed roles.
    enabledForRoles: [{ type: String, enum: ["student", "faculty", "hod", "admin", "super_admin"] }],
    // Per-department override
    enabledForDepartments: [{ type: mongoose.Schema.Types.ObjectId, ref: "Department" }],
    category: {
      type: String,
      enum: ["ai", "documents", "analytics", "social", "admin", "ui", "other"],
      default: "other",
    },
    updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
  },
  { timestamps: true }
);

const FeatureFlag = mongoose.model("FeatureFlag", featureFlagSchema);
export default FeatureFlag;

import mongoose from "mongoose";

const departmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Department name is required"],
      trim: true,
      unique: true,
    },
    code: {
      type: String,
      required: [true, "Department code is required"],
      uppercase: true,
      trim: true,
      unique: true,
    },
    description: { type: String },
    hod: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    faculty: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
    isActive: { type: Boolean, default: true },
    settings: {
      allowStudentUpload: { type: Boolean, default: false },
      requireDocumentApproval: { type: Boolean, default: true },
      maxUploadSizeMB: { type: Number, default: 50 },
    },
    logo: { type: String },
    color: { type: String, default: "#6366f1" },
  },
  { timestamps: true }
);


const Department = mongoose.model("Department", departmentSchema);
export default Department;

import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    subject: { type: String, required: true, trim: true },
    subjectCode: { type: String, trim: true },
    semester: { type: Number, min: 1, max: 10 },
    academicYear: { type: String },
    present: { type: Number, default: 0, min: 0 },
    absent: { type: Number, default: 0, min: 0 },
    total: { type: Number, default: 0, min: 0 },
    percentage: { type: Number, default: 0 },
    status: {
      type: String,
      enum: ["safe", "warning", "danger"],
      default: "safe",
    },
    lastUpdated: { type: Date, default: Date.now },
  },
  { timestamps: true }
);

attendanceSchema.index({ student: 1 });
attendanceSchema.index({ student: 1, subject: 1 }, { unique: true });

// Auto-compute percentage and status
attendanceSchema.pre("save", function (next) {
  this.total = this.present + this.absent;
  this.percentage = this.total > 0 ? parseFloat(((this.present / this.total) * 100).toFixed(2)) : 0;
  this.status = this.percentage >= 75 ? "safe" : this.percentage >= 65 ? "warning" : "danger";
  next();
});

const AttendanceRecord = mongoose.model("AttendanceRecord", attendanceSchema);
export default AttendanceRecord;

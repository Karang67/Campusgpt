import mongoose from "mongoose";

const documentSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: [true, "Document title is required"],
      trim: true,
    },
    description: { type: String, trim: true },
    type: {
      type: String,
      enum: ["pdf", "docx", "txt", "ppt", "pptx", "image", "other"],
      required: true,
    },
    category: {
      type: String,
      enum: ["syllabus", "notes", "circular", "timetable", "question_paper", "regulation", "notice", "other"],
      default: "other",
    },
    // Cloudinary info
    url: { type: String, required: true },
    publicId: { type: String, required: true },
    fileSize: { type: Number }, // bytes
    mimeType: { type: String },

    // Ownership
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    department: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Department",
    },

    // Access control
    visibility: {
      type: String,
      enum: ["public", "department", "faculty", "admin"],
      default: "department",
    },
    targetRoles: [{ type: String, enum: ["student", "faculty", "hod", "admin", "super_admin"] }],

    // Metadata
    tags: [{ type: String, trim: true }],
    subject: { type: String, trim: true },
    semester: { type: Number, min: 1, max: 10 },
    academicYear: { type: String },

    // Approval workflow
    status: {
      type: String,
      enum: ["pending", "approved", "rejected"],
      default: "pending",
    },
    approvedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    approvedAt: { type: Date },
    rejectionReason: { type: String },

    // RAG processing
    isProcessed: { type: Boolean, default: false },
    processingStatus: {
      type: String,
      enum: ["not_started", "processing", "completed", "failed"],
      default: "not_started",
    },
    processingError: { type: String },
    processedAt: { type: Date },
    chunkCount: { type: Number, default: 0 },

    // Version history
    version: { type: Number, default: 1 },
    previousVersions: [
      {
        url: String,
        publicId: String,
        version: Number,
        updatedAt: Date,
        updatedBy: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
      },
    ],

    // Stats
    downloadCount: { type: Number, default: 0 },
    viewCount: { type: Number, default: 0 },

    isDeleted: { type: Boolean, default: false },
    deletedAt: { type: Date },
  },
  { timestamps: true }
);

documentSchema.index({ department: 1, status: 1 });
documentSchema.index({ uploadedBy: 1 });
documentSchema.index({ category: 1 });
documentSchema.index({ tags: 1 });
documentSchema.index({ isDeleted: 1 });
documentSchema.index({ title: "text", description: "text", tags: "text" });

const Document = mongoose.model("Document", documentSchema);
export default Document;

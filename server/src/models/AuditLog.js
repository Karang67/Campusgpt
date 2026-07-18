import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: "User" },
    userEmail: { type: String }, // denormalized for when user is deleted
    userRole: { type: String },
    action: {
      type: String,
      required: true,
      enum: [
        "login", "logout", "register", "password_reset", "otp_verified",
        "upload", "delete", "download", "update",
        "role_change", "permission_change", "settings_change",
        "ai_chat", "ai_generate", "ai_summarize",
        "user_create", "user_update", "user_delete",
        "department_create", "department_update", "department_delete",
        "document_approve", "document_reject",
        "feature_flag_change", "api_key_access",
        "error", "security_alert",
      ],
    },
    resource: { type: String }, // e.g., "Document", "User", "ChatSession"
    resourceId: { type: mongoose.Schema.Types.ObjectId },
    details: { type: mongoose.Schema.Types.Mixed }, // additional context
    ip: { type: String },
    userAgent: { type: String },
    status: { type: String, enum: ["success", "failure"], default: "success" },
    errorMessage: { type: String },
  },
  { timestamps: true }
);

auditLogSchema.index({ user: 1, createdAt: -1 });
auditLogSchema.index({ action: 1, createdAt: -1 });
auditLogSchema.index({ createdAt: -1 });

const AuditLog = mongoose.model("AuditLog", auditLogSchema);
export default AuditLog;

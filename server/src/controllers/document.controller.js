import { asyncHandler } from "../utils/asyncHandler.js";
import Document from "../models/Document.js";
import AuditLog from "../models/AuditLog.js";
import Notification from "../models/Notification.js";
import { uploadToCloudinary, deleteFromCloudinary } from "../config/cloudinary.js";
import { AppError } from "../utils/AppError.js";
import { emitToUser } from "../socket/index.js";
import { processDocument } from "../services/rag.service.js";
import logger from "../utils/logger.js";

export const uploadDocument = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("No file uploaded", 400);
  const { title, description, category, department, visibility, tags, subject, semester, academicYear } = req.body;

  // Upload to Cloudinary
  const result = await uploadToCloudinary(req.file.buffer, {
    resource_type: "raw",
    folder: "campusgpt/documents",
    public_id: `${Date.now()}-${req.file.originalname.replace(/\s+/g, "-")}`,
  });

  const docType = req.file.mimetype.includes("pdf") ? "pdf"
    : req.file.mimetype.includes("word") ? "docx"
    : req.file.mimetype.includes("text") ? "txt"
    : req.file.mimetype.includes("presentation") ? "pptx"
    : req.file.mimetype.startsWith("image/") ? "image" : "other";

  const document = await Document.create({
    title,
    description,
    type: docType,
    category: category || "other",
    url: result.secure_url,
    publicId: result.public_id,
    fileSize: req.file.size,
    mimeType: req.file.mimetype,
    uploadedBy: req.user.id,
    department,
    visibility: visibility || "department",
    tags: tags ? tags.split(",").map((t) => t.trim()) : [],
    subject,
    semester,
    academicYear,
    status: req.user.role === "admin" || req.user.role === "super_admin" ? "approved" : "pending",
  });

  await AuditLog.create({
    user: req.user.id, userEmail: req.user.email, userRole: req.user.role,
    action: "upload", resource: "Document", resourceId: document._id,
    details: { title, fileName: req.file.originalname }, ip: req.ip,
  });

  // Auto-trigger RAG processing for text-extractable formats
  const processable = ["pdf", "docx", "txt"];
  if (processable.includes(docType)) {
    setImmediate(async () => {
      try {
        await processDocument({
          documentId: document._id,
          buffer: req.file.buffer,
          mimeType: req.file.mimetype,
          metadata: { title, department, subject, category: category || "other", academicYear },
        });
        logger.info(`[RAG] Auto-processed document: ${document._id}`);
      } catch (err) {
        logger.error(`[RAG] Auto-processing failed for ${document._id}: ${err.message}`);
      }
    });
  }

  res.status(201).json({ success: true, message: "Document uploaded successfully. Processing started.", data: { document } });
});

export const getAllDocuments = asyncHandler(async (req, res) => {
  const { page = 1, limit = 20, category, department, status, search, type } = req.query;
  const query = { isDeleted: false };

  if (category) query.category = category;
  if (department) query.department = department;
  if (type) query.type = type;

  // Status filter based on role
  if (req.user.role === "student") {
    query.status = "approved";
    query.visibility = { $in: ["public", "department"] };
  } else if (status) {
    query.status = status;
  }

  if (search) query.$text = { $search: search };

  const skip = (parseInt(page) - 1) * parseInt(limit);
  const [documents, total] = await Promise.all([
    Document.find(query)
      .populate("uploadedBy", "name email role")
      .populate("department", "name code")
      .skip(skip).limit(parseInt(limit)).sort({ createdAt: -1 })
      .lean(),
    Document.countDocuments(query),
  ]);

  res.json({ success: true, data: { documents, total, page: parseInt(page), totalPages: Math.ceil(total / limit) } });
});

export const getDocumentById = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id)
    .populate("uploadedBy", "name email role")
    .populate("department", "name code")
    .populate("approvedBy", "name email");
  if (!doc || doc.isDeleted) throw new AppError("Document not found", 404);
  await Document.findByIdAndUpdate(req.params.id, { $inc: { viewCount: 1 } });
  res.json({ success: true, data: { document: doc } });
});

export const updateDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw new AppError("Document not found", 404);
  if (doc.uploadedBy.toString() !== req.user.id && !["admin", "super_admin"].includes(req.user.role)) {
    throw new AppError("Not authorized to update this document", 403);
  }
  const updated = await Document.findByIdAndUpdate(req.params.id, req.body, { new: true });
  res.json({ success: true, data: { document: updated } });
});

export const deleteDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc) throw new AppError("Document not found", 404);
  if (doc.uploadedBy.toString() !== req.user.id && !["admin", "super_admin"].includes(req.user.role)) {
    throw new AppError("Not authorized to delete this document", 403);
  }
  // Soft delete
  await Document.findByIdAndUpdate(req.params.id, { isDeleted: true, deletedAt: new Date() });
  await deleteFromCloudinary(doc.publicId, "raw");
  res.json({ success: true, message: "Document deleted" });
});

export const approveDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findByIdAndUpdate(req.params.id,
    { status: "approved", approvedBy: req.user.id, approvedAt: new Date() },
    { new: true }
  );
  if (!doc) throw new AppError("Document not found", 404);
  // Notify uploader
  const notif = await Notification.create({
    user: doc.uploadedBy,
    type: "document_approved",
    title: "Document Approved ✅",
    message: `"${doc.title}" has been approved and is now visible to students.`,
    link: `/documents/${doc._id}`,
  });
  emitToUser(doc.uploadedBy.toString(), "notification", notif);
  res.json({ success: true, data: { document: doc } });
});

export const rejectDocument = asyncHandler(async (req, res) => {
  const { reason } = req.body;
  const doc = await Document.findByIdAndUpdate(req.params.id,
    { status: "rejected", rejectionReason: reason },
    { new: true }
  );
  if (!doc) throw new AppError("Document not found", 404);
  const notif = await Notification.create({
    user: doc.uploadedBy,
    type: "document_rejected",
    title: "Document Rejected ❌",
    message: `"${doc.title}" was rejected. Reason: ${reason || "No reason provided"}`,
    link: `/documents/${doc._id}`,
  });
  emitToUser(doc.uploadedBy.toString(), "notification", notif);
  res.json({ success: true, data: { document: doc } });
});

export const triggerProcessing = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc || doc.isDeleted) throw new AppError("Document not found", 404);

  // Mark as queued
  await Document.findByIdAndUpdate(req.params.id, { processingStatus: "processing" });

  // Async reprocess — fetch from Cloudinary URL and re-run RAG
  setImmediate(async () => {
    try {
      const fetch = (await import("node-fetch")).default;
      const response = await fetch(doc.url);
      const arrayBuffer = await response.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);

      await processDocument({
        documentId: doc._id,
        buffer,
        mimeType: doc.mimeType,
        metadata: {
          title: doc.title,
          department: doc.department?.toString(),
          subject: doc.subject,
          category: doc.category,
          academicYear: doc.academicYear,
        },
      });
      logger.info(`[RAG] Manual re-processing complete: ${doc._id}`);
    } catch (err) {
      logger.error(`[RAG] Manual re-processing failed for ${doc._id}: ${err.message}`);
      await Document.findByIdAndUpdate(req.params.id, { processingStatus: "failed", processingError: err.message });
    }
  });

  res.json({ success: true, message: "Document queued for RAG processing" });
});

export const downloadDocument = asyncHandler(async (req, res) => {
  const doc = await Document.findById(req.params.id);
  if (!doc || doc.isDeleted) throw new AppError("Document not found", 404);
  await Document.findByIdAndUpdate(req.params.id, { $inc: { downloadCount: 1 } });
  await AuditLog.create({
    user: req.user.id, userEmail: req.user.email, userRole: req.user.role,
    action: "download", resource: "Document", resourceId: doc._id, ip: req.ip,
  });
  res.json({ success: true, data: { url: doc.url } });
});

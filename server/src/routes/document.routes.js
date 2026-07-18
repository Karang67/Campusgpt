import { Router } from "express";
import { protect, facultyOrAbove, hodOrAbove, adminOrAbove } from "../middleware/auth.js";
import multer from "multer";
import {
  uploadDocument, getAllDocuments, getDocumentById,
  updateDocument, deleteDocument, approveDocument, rejectDocument,
  triggerProcessing, downloadDocument,
} from "../controllers/document.controller.js";

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 100 * 1024 * 1024 }, // 100MB
  fileFilter: (req, file, cb) => {
    const allowed = [
      "application/pdf",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      "application/msword",
      "text/plain",
      "application/vnd.ms-powerpoint",
      "application/vnd.openxmlformats-officedocument.presentationml.presentation",
      "image/jpeg", "image/png", "image/webp",
    ];
    if (allowed.includes(file.mimetype)) cb(null, true);
    else cb(new Error("File type not supported"), false);
  },
});

const router = Router();

router.use(protect);

router.route("/")
  .get(getAllDocuments)
  .post(facultyOrAbove, upload.single("file"), uploadDocument);

router.route("/:id")
  .get(getDocumentById)
  .put(facultyOrAbove, updateDocument)
  .delete(facultyOrAbove, deleteDocument);

router.get("/:id/download", downloadDocument);
router.post("/:id/process", adminOrAbove, triggerProcessing);
router.patch("/:id/approve", hodOrAbove, approveDocument);
router.patch("/:id/reject", hodOrAbove, rejectDocument);

export default router;

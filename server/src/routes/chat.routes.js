import { Router } from "express";
import { protect } from "../middleware/auth.js";
import multer from "multer";
import {
  createSession, getSessions, getSession, deleteSession, updateSessionTitle,
  sendMessage, sendVoiceMessage, chatWithPDF,
} from "../controllers/chat.controller.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

const router = Router();

router.use(protect);

router.route("/sessions")
  .get(getSessions)
  .post(createSession);

router.route("/sessions/:id")
  .get(getSession)
  .delete(deleteSession);

router.patch("/sessions/:id/title", updateSessionTitle);

// Streaming SSE endpoint for AI responses
router.post("/sessions/:id/message", sendMessage);

// Voice input (Whisper STT)
router.post("/voice", upload.single("audio"), sendVoiceMessage);

// PDF Chat
router.post("/pdf", upload.single("file"), chatWithPDF);

export default router;

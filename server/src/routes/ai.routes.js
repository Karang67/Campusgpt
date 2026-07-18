import { Router } from "express";
import { protect } from "../middleware/auth.js";
import multer from "multer";
import {
  generateNotes, generateQuestions, generateStudyPlan, getMyStudyPlans, deleteStudyPlan,
  predictAttendance, getMyAttendance,
  analyzeResume, summarizeDocument,
  generateFlashcards, analyzeNotice, trackSyllabus, textToSpeech,
} from "../controllers/ai.controller.js";

const upload = multer({ storage: multer.memoryStorage(), limits: { fileSize: 50 * 1024 * 1024 } });

const router = Router();
router.use(protect);

// AI Tools
router.post("/notes", generateNotes);
router.post("/questions", generateQuestions);
router.post("/study-plan", generateStudyPlan);
router.get("/study-plans", getMyStudyPlans);
router.delete("/study-plans/:id", deleteStudyPlan);
router.post("/attendance", predictAttendance);
router.get("/attendance", getMyAttendance);
router.post("/resume", upload.single("resume"), analyzeResume);
router.post("/summarize", summarizeDocument);
router.post("/flashcards", generateFlashcards);
router.post("/notice", analyzeNotice);
router.post("/syllabus", trackSyllabus);
router.post("/tts", textToSpeech);

export default router;

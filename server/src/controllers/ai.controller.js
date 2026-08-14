import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import {
  generateNotesAI,
  generateQuestionsAI,
  generateStudyPlanAI,
  summarizeDocumentAI,
  analyzeResumeAI,
  generateAttendanceAdvice,
} from "../services/ai.service.js";
import DocumentChunk from "../models/DocumentChunk.js";
import Document from "../models/Document.js";
import StudyPlan from "../models/StudyPlan.js";
import AttendanceRecord from "../models/AttendanceRecord.js";
import logger from "../utils/logger.js";

// ─── Notes Generator ──────────────────────────────────────────────────────────

export const generateNotes = asyncHandler(async (req, res) => {
  const { topic, subject, level, additionalContext } = req.body;
  if (!topic || !subject) throw new AppError("topic and subject are required", 400);

  const notes = await generateNotesAI({ topic, subject, level, additionalContext });
  res.json({ success: true, data: { notes, topic, subject } });
});

// ─── Question Paper Generator ──────────────────────────────────────────────────

export const generateQuestions = asyncHandler(async (req, res) => {
  const { subject, topics, examType, difficulty, count } = req.body;
  if (!subject || !topics) throw new AppError("subject and topics are required", 400);

  const questionPaper = await generateQuestionsAI({ subject, topics, examType, difficulty, count });
  res.json({ success: true, data: { questionPaper, subject } });
});

// ─── Study Plan Generator ──────────────────────────────────────────────────────

export const generateStudyPlan = asyncHandler(async (req, res) => {
  const { subjects, examDate, dailyHours, title } = req.body;
  if (!subjects || !examDate) throw new AppError("subjects and examDate are required", 400);

  const schedule = await generateStudyPlanAI({ subjects, examDate, dailyHours });

  // Save to DB
  const plan = await StudyPlan.create({
    student: req.user.id,
    title: title || `Exam Plan - ${new Date(examDate).toDateString()}`,
    subjects: Array.isArray(subjects) ? subjects : [{ name: subjects, weightage: 1 }],
    examDate,
    dailyStudyHours: dailyHours || 4,
    schedule: schedule.slice(0, 200), // cap
    aiGenerated: true,
    generationPrompt: JSON.stringify(req.body),
  });

  res.json({ success: true, data: { plan, schedule } });
});

export const getMyStudyPlans = asyncHandler(async (req, res) => {
  const plans = await StudyPlan.find({ student: req.user.id, isActive: true }).sort({ createdAt: -1 });
  res.json({ success: true, data: { plans } });
});

export const deleteStudyPlan = asyncHandler(async (req, res) => {
  await StudyPlan.findOneAndUpdate({ _id: req.params.id, student: req.user.id }, { isActive: false });
  res.json({ success: true, message: "Study plan deleted" });
});

// ─── Attendance Predictor ──────────────────────────────────────────────────────

export const predictAttendance = asyncHandler(async (req, res) => {
  const { present, absent, totalRequired = 20, subjectName } = req.body;
  if (present === undefined || absent === undefined) {
    throw new AppError("present and absent are required", 400);
  }

  const result = await generateAttendanceAdvice({
    present: parseInt(present),
    absent: parseInt(absent),
    totalRequired: parseInt(totalRequired),
    subjectName,
  });

  // Upsert attendance record if subjectName provided and user is student
  if (subjectName && req.user.role === "student") {
    await AttendanceRecord.findOneAndUpdate(
      { student: req.user.id, subject: subjectName },
      { present: parseInt(present), absent: parseInt(absent), percentage: result.currentPercentage, status: result.status },
      { upsert: true, new: true }
    );
  }

  res.json({ success: true, data: result });
});

export const getMyAttendance = asyncHandler(async (req, res) => {
  const records = await AttendanceRecord.find({ student: req.user.id }).sort({ subject: 1 });
  res.json({ success: true, data: { records } });
});

import { extractText } from "../services/rag.service.js";

// ─── Resume Analyzer ──────────────────────────────────────────────────────────

export const analyzeResume = asyncHandler(async (req, res) => {
  let textToAnalyze = req.body.resumeText || "";
  const { targetRole = "Software Engineer", jobDescription } = req.body;

  if (req.file) {
    logger.info(`Extracting text from uploaded resume file: ${req.file.originalname} (${req.file.mimetype})`);
    try {
      const extracted = await extractText(req.file.buffer, req.file.mimetype);
      if (extracted && extracted.trim().length > 10) {
        textToAnalyze = extracted;
      }
    } catch (extractErr) {
      logger.warn(`Failed to extract text via parser: ${extractErr.message}`);
      textToAnalyze = req.file.buffer.toString("utf-8");
    }
  }

  if (!textToAnalyze || textToAnalyze.trim().length < 10) {
    throw new AppError("Could not extract readable text from resume. Please upload a PDF, DOCX, DOC, or TXT file or paste your resume text.", 400);
  }

  const analysis = await analyzeResumeAI({ resumeText: textToAnalyze, targetRole, jobDescription });
  res.json({ success: true, data: { analysis } });
});

// ─── Document Summarizer ──────────────────────────────────────────────────────

export const summarizeDocument = asyncHandler(async (req, res) => {
  const { documentId, maxLength } = req.body;
  if (!documentId) throw new AppError("documentId is required", 400);

  // Get all chunks for this document
  const chunks = await DocumentChunk.find({ document: documentId }).sort({ chunkIndex: 1 }).limit(20);
  if (chunks.length === 0) throw new AppError("Document has not been processed yet", 400);

  const fullText = chunks.map((c) => c.content).join("\n\n");
  const summary = await summarizeDocumentAI({ text: fullText, maxLength });

  res.json({ success: true, data: { summary, documentId } });
});

// ─── Stubs for less-critical endpoints ────────────────────────────────────────

export const generateFlashcards = asyncHandler(async (req, res) => {
  const { topic, subject, count = 10 } = req.body;
  if (!topic || !subject) throw new AppError("topic and subject are required", 400);

  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({ model: "gemini-2.0-flash" });

  const result = await model.generateContent(
    `Generate ${count} flashcards for "${topic}" in ${subject}. ` +
    `Return ONLY valid JSON (no markdown): {"flashcards": [{"front": "question", "back": "answer"}]}`
  );
  const text = result.response.text().replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  const parsed = JSON.parse(text);
  res.json({ success: true, data: parsed });
});

export const analyzeNotice = asyncHandler(async (req, res) => {
  const { noticeText } = req.body;
  if (!noticeText) throw new AppError("noticeText is required", 400);

  const { GoogleGenerativeAI } = await import("@google/generative-ai");
  const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  const model = genAI.getGenerativeModel({
    model: "gemini-2.0-flash",
    systemInstruction: "Extract and summarize key information from university notices. Return ONLY valid JSON (no markdown) with: summary, keyDates, actionRequired, targetAudience.",
  });

  const result = await model.generateContent(noticeText);
  const text = result.response.text().replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
  res.json({ success: true, data: JSON.parse(text) });
});

export const trackSyllabus = asyncHandler(async (req, res) => {
  res.json({ success: true, data: { message: "Syllabus tracking coming soon" } });
});

export const textToSpeech = asyncHandler(async (req, res) => {
  const { text } = req.body;
  if (!text) throw new AppError("text is required", 400);
  // TTS is handled client-side via the Web Speech API.
  // Return the text so the client can use the browser's built-in speech synthesis.
  res.status(501).json({ success: false, message: "Server-side TTS not available. Use browser Web Speech API.", text });
});

import { asyncHandler } from "../utils/asyncHandler.js";
import ChatSession from "../models/ChatSession.js";
import { AppError } from "../utils/AppError.js";
import { streamRAGResponse } from "../services/ai.service.js";
import logger from "../utils/logger.js";

export const createSession = asyncHandler(async (req, res) => {
  const session = await ChatSession.create({
    user: req.user.id,
    title: req.body.title || "New Chat",
    context: req.body.context,
  });
  res.status(201).json({ success: true, data: { session } });
});

export const getSessions = asyncHandler(async (req, res) => {
  const { archived = false } = req.query;
  const sessions = await ChatSession.find({ user: req.user.id, isArchived: archived === "true" })
    .select("-messages")
    .sort({ updatedAt: -1 })
    .limit(50);
  res.json({ success: true, data: { sessions } });
});

export const getSession = asyncHandler(async (req, res) => {
  const session = await ChatSession.findOne({ _id: req.params.id, user: req.user.id });
  if (!session) throw new AppError("Session not found", 404);
  res.json({ success: true, data: { session } });
});

export const deleteSession = asyncHandler(async (req, res) => {
  await ChatSession.findOneAndDelete({ _id: req.params.id, user: req.user.id });
  res.json({ success: true, message: "Session deleted" });
});

export const updateSessionTitle = asyncHandler(async (req, res) => {
  const session = await ChatSession.findOneAndUpdate(
    { _id: req.params.id, user: req.user.id },
    { title: req.body.title },
    { new: true }
  );
  if (!session) throw new AppError("Session not found", 404);
  res.json({ success: true, data: { session } });
});

// ─── Send Message (SSE streaming) ────────────────────────────────────────────

export const sendMessage = asyncHandler(async (req, res) => {
  const { content, filters } = req.body;
  if (!content?.trim()) throw new AppError("Message content is required", 400);

  const session = await ChatSession.findOne({ _id: req.params.id, user: req.user.id });
  if (!session) throw new AppError("Session not found", 404);

  // Set SSE headers
  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  // Add user message to history
  session.messages.push({ role: "user", content });

  // Build history for context (exclude last user message — it's the current question)
  const history = session.messages.slice(-12, -1).map((m) => ({
    role: m.role,
    content: m.content,
  }));

  // Determine department filter from user
  const searchFilters = {
    ...(req.user.department ? { department: req.user.department.toString() } : {}),
    ...filters,
  };

  try {
    // Stream RAG response
    const { fullContent, citations } = await streamRAGResponse({
      question: content,
      history,
      filters: searchFilters,
      res,
    });

    // Save assistant reply to DB
    session.messages.push({
      role: "assistant",
      content: fullContent,
      citations: citations.map((c) => ({ documentName: c.documentTitle, relevanceScore: c.relevanceScore })),
    });

    // Auto-generate title from first message
    if (session.messages.length === 2 && session.title === "New Chat") {
      session.title = content.slice(0, 60) + (content.length > 60 ? "..." : "");
    }

    session.messageCount = session.messages.length;
    session.lastMessageAt = new Date();
    await session.save();
  } catch (err) {
    logger.error(`[Chat] sendMessage error: ${err.message}`);
    if (!res.headersSent) {
      res.write(`data: ${JSON.stringify({ type: "error", message: err.message })}\n\n`);
      res.end();
    }
  }
});

// ─── Voice Input (Whisper STT) ─────────────────────────────────────────────────

export const sendVoiceMessage = asyncHandler(async (req, res) => {
  if (!req.file) throw new AppError("No audio file uploaded", 400);

  try {
    const OpenAI = (await import("openai")).default;
    const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

    const { Readable } = await import("stream");
    const audioStream = Readable.from(req.file.buffer);
    audioStream.path = "audio.webm"; // Whisper needs a filename hint

    const transcription = await openai.audio.transcriptions.create({
      file: audioStream,
      model: "whisper-1",
      language: "en",
    });

    res.json({ success: true, data: { transcript: transcription.text } });
  } catch (err) {
    logger.error(`[Chat] Whisper error: ${err.message}`);
    throw new AppError("Voice transcription failed: " + err.message, 500);
  }
});

// ─── PDF Chat ──────────────────────────────────────────────────────────────────

export const chatWithPDF = asyncHandler(async (req, res) => {
  const { question, documentId } = req.body;
  if (!question || !documentId) throw new AppError("question and documentId are required", 400);

  res.setHeader("Content-Type", "text/event-stream");
  res.setHeader("Cache-Control", "no-cache");
  res.setHeader("Connection", "keep-alive");
  res.setHeader("X-Accel-Buffering", "no");
  res.flushHeaders?.();

  await streamRAGResponse({
    question,
    history: [],
    filters: { documentId },
    res,
  });
});

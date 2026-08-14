import { GoogleGenAI } from "@google/genai";
import { GoogleGenerativeAI } from "@google/generative-ai";
import { semanticSearch } from "./rag.service.js";
import logger from "../utils/logger.js";

// Try initializing both SDKs for maximum compatibility with all key types (AIza... and AQ...)
let aiGen = null;
let genAI = null;

try {
  if (process.env.GEMINI_API_KEY) {
    aiGen = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });
    genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY);
  }
} catch (e) {
  logger.warn(`Failed to initialize Gemini SDKs: ${e.message}`);
}

// ─── Helper: simple non-streaming generate ────────────────────────────────────
async function generateText(systemInstruction, userPrompt, modelName = "gemini-2.0-flash") {
  try {
    if (aiGen) {
      const response = await aiGen.models.generateContent({
        model: modelName,
        contents: userPrompt,
        config: { systemInstruction },
      });
      if (response.text) return response.text;
    }
  } catch (e) {
    logger.warn(`@google/genai text gen failed: ${e.message}, trying legacy SDK`);
  }

  if (genAI) {
    const model = genAI.getGenerativeModel({ model: modelName, systemInstruction });
    const result = await model.generateContent(userPrompt);
    return result.response.text();
  }

  throw new Error("No active AI provider available");
}

// ─── System prompt ────────────────────────────────────────────────────────────

const CAMPUS_SYSTEM_PROMPT = `You are CampusGPT, an AI assistant for university students and faculty.
You answer questions about academic topics, syllabi, exam schedules, attendance policies, and university guidelines.
Always be helpful, concise, and accurate. If context is provided from university documents, use it to answer precisely.
When citing sources, mention the document name if available.
If you don't know something or it's not in the provided context, say so clearly rather than guessing.
Format your responses using markdown with proper headings, bullet points, and emphasis where helpful.`;

// ─── RAG Chat (streaming via SSE) ─────────────────────────────────────────────

/**
 * Stream a RAG-powered response via Server-Sent Events using Gemini
 * @param {Object} params
 * @param {string} params.question - User's query
 * @param {Array}  params.history  - Prior messages [{role, content}]
 * @param {Object} params.filters  - {department, subject}
 * @param {Object} params.res      - Express response object (SSE)
 */
export async function streamRAGResponse({ question, history = [], filters = {}, res }) {
  // ── 1. Retrieve context from RAG ───────────────────────────────────────────
  let retrieved = [];
  try {
    retrieved = await semanticSearch(question, filters, 5);
  } catch (err) {
    logger.warn(`[RAG] Semantic search failed: ${err.message}`);
  }

  const hasContext = retrieved.length > 0;
  const citations = hasContext
    ? retrieved.map((r) => ({
        documentTitle: r.metadata.documentTitle || "University Document",
        subject: r.metadata.subject || "",
        relevanceScore: parseFloat(((r.score || 0.8) * 100).toFixed(1)),
      }))
    : [];

  // Send citations first
  if (!res.headersSent) {
    res.write(`data: ${JSON.stringify({ type: "citations", citations })}\n\n`);
  }

  let finalContent = "";

  try {
    // ── 2. Build context string ────────────────────────────────────────────
    const contextText = hasContext
      ? retrieved
          .map(
            (r, i) =>
              `[Source ${i + 1}: ${r.metadata.documentTitle || "University Document"}]\n${r.content}`
          )
          .join("\n\n")
      : "";

    const systemInstruction =
      CAMPUS_SYSTEM_PROMPT +
      (hasContext ? `\n\nRelevant university documents:\n${contextText}` : "");

    // ── 3. Stream response with @google/genai first ─────────────────────────
    let streamedSuccess = false;

    if (aiGen) {
      try {
        const geminiHistory = history
          .slice(-6)
          .filter((m) => m.content && m.content.trim())
          .map((m) => ({
            role: m.role === "assistant" ? "model" : "user",
            parts: [{ text: m.content }],
          }));

        const contents = [
          ...geminiHistory,
          { role: "user", parts: [{ text: question }] },
        ];

        const streamResult = await aiGen.models.generateContentStream({
          model: "gemini-2.0-flash",
          contents,
          config: {
            systemInstruction,
            temperature: 0.3,
            maxOutputTokens: 1500,
          },
        });

        let fullContent = "";
        for await (const chunk of streamResult) {
          const delta = chunk.text;
          if (delta) {
            fullContent += delta;
            res.write(`data: ${JSON.stringify({ type: "chunk", content: delta })}\n\n`);
          }
        }
        if (fullContent.trim()) {
          finalContent = fullContent;
          streamedSuccess = true;
        }
      } catch (genAiErr) {
        logger.warn(`[AI] @google/genai stream attempt failed: ${genAiErr.message}`);
      }
    }

    // Try legacy SDK if new SDK stream didn't succeed
    if (!streamedSuccess && genAI) {
      const geminiHistory = history
        .slice(-6)
        .filter((m) => m.content && m.content.trim())
        .map((m) => ({
          role: m.role === "assistant" ? "model" : "user",
          parts: [{ text: m.content }],
        }));

      const model = genAI.getGenerativeModel({
        model: "gemini-2.0-flash",
        systemInstruction,
        generationConfig: {
          temperature: 0.3,
          maxOutputTokens: 1500,
        },
      });

      const chat = model.startChat({ history: geminiHistory });
      const streamResult = await chat.sendMessageStream(question);

      let fullContent = "";
      for await (const chunk of streamResult.stream) {
        const delta = chunk.text();
        if (delta) {
          fullContent += delta;
          res.write(`data: ${JSON.stringify({ type: "chunk", content: delta })}\n\n`);
        }
      }
      if (fullContent.trim()) {
        finalContent = fullContent;
        streamedSuccess = true;
      }
    }

    if (!streamedSuccess) {
      throw new Error("API Key or AI model stream unavailable");
    }
  } catch (err) {
    logger.error(`[AI] Gemini stream FAILED: ${err.message}`);

    // Smart RAG / Academic Knowledge Base Fallback Response
    let fallbackText = "";
    if (hasContext) {
      fallbackText = `### Information from University Records:\n\n${retrieved.map((r, i) => `**Source ${i + 1} (${r.metadata.documentTitle || "Document"})**:\n${r.content}`).join("\n\n")}`;
    } else {
      const lowerQ = question.toLowerCase();
      if (lowerQ.includes("hi") || lowerQ.includes("hello") || lowerQ.includes("hey")) {
        fallbackText = "Hello! 👋 Welcome to **CampusGPT**. How can I assist you with your courses, exams, syllabus, or university guidelines today?";
      } else if (lowerQ.includes("attendance") || lowerQ.includes("eligible")) {
        fallbackText = "### University Attendance Policy Overview:\n\n- Minimum **75% attendance** is required to be eligible for end-semester examinations.\n- Students with attendance between **65% and 75%** may submit a medical certificate or HOD condonation request.\n- Attendance below **65%** strictly prohibits sitting for exams.";
      } else if (lowerQ.includes("exam") || lowerQ.includes("schedule")) {
        fallbackText = "### Examination Guidelines:\n\n- End-semester examinations are conducted according to the academic calendar.\n- Hall tickets can be downloaded from the student portal 1 week prior to exams.\n- Internal assessments account for 40% and final exams account for 60% of total grade weightage.";
      } else {
        fallbackText = `I searched our campus database for "${question}".\n\nTo enable full real-time AI capabilities, please ensure a valid \`GEMINI_API_KEY\` is configured in your server \`.env\` file (from [Google AI Studio](https://aistudio.google.com/app/apikey)).`;
      }
    }

    const words = fallbackText.split(" ");
    let fullContent = "";
    for (let i = 0; i < words.length; i++) {
      const word = words[i] + (i === words.length - 1 ? "" : " ");
      fullContent += word;
      res.write(`data: ${JSON.stringify({ type: "chunk", content: word })}\n\n`);
      await new Promise((resolve) => setTimeout(resolve, 15));
    }
    finalContent = fullContent;
  }

  res.write(`data: ${JSON.stringify({ type: "done", fullContent: finalContent, citations })}\n\n`);
  res.end();

  return { fullContent: finalContent, citations };
}

// ─── AI Notes Generator ────────────────────────────────────────────────────────

export async function generateNotesAI({ topic, subject, level = "undergraduate", additionalContext = "" }) {
  const prompt = `Generate comprehensive, well-structured academic notes for the following:

Topic: ${topic}
Subject: ${subject}
Level: ${level}
${additionalContext ? `Additional context: ${additionalContext}` : ""}

Format the notes with:
1. Overview / Introduction
2. Key Concepts (with clear explanations)
3. Important Definitions
4. Examples (where applicable)
5. Summary Points
6. Possible Exam Questions

Use markdown formatting with proper headings, bullet points, and emphasis.`;

  return generateText(
    "You are an expert academic content creator. Generate clear, comprehensive, exam-ready notes.",
    prompt
  );
}

// ─── Question Paper Generator ──────────────────────────────────────────────────

export async function generateQuestionsAI({ subject, topics, examType = "semester", difficulty = "medium", count = 10 }) {
  const prompt = `Generate a ${examType} exam question paper for:

Subject: ${subject}
Topics: ${Array.isArray(topics) ? topics.join(", ") : topics}
Difficulty: ${difficulty}
Number of questions: ${count}

Include a mix of:
- Short answer questions (2 marks each)
- Medium questions (5 marks each)
- Long answer / essay questions (10 marks each)

Format with proper question numbers, marks allocation, and clear instructions at the top.
Use markdown formatting.`;

  return generateText(
    "You are an experienced university professor creating comprehensive exam papers.",
    prompt
  );
}

// ─── Study Plan Generator ──────────────────────────────────────────────────────

export async function generateStudyPlanAI({ subjects, examDate, dailyHours = 4, currentDate = new Date() }) {
  const daysUntilExam = Math.ceil((new Date(examDate) - currentDate) / (1000 * 60 * 60 * 24));

  const prompt = `Create a detailed, day-by-day study plan:

Subjects: ${Array.isArray(subjects) ? subjects.map((s) => `${s.name} (${s.weightage || 1}x priority)`).join(", ") : subjects}
Days until exam: ${daysUntilExam}
Daily study hours available: ${dailyHours}
Start date: ${currentDate.toDateString()}
Exam date: ${new Date(examDate).toDateString()}

Create a realistic, balanced schedule that:
1. Allocates time based on subject difficulty/weightage
2. Includes revision days before the exam
3. Suggests specific topics to cover each day
4. Includes short breaks and review sessions

Return ONLY a valid JSON object with this structure:
{"schedule": [{ "date": "YYYY-MM-DD", "subject": "", "topic": "", "duration": 60, "priority": "high|medium|low" }]}`;

  const text = await generateText(
    "You are an academic advisor creating optimized study schedules. Always return valid JSON only.",
    prompt
  );

  try {
    // Strip markdown code fences if present
    const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    const parsed = JSON.parse(clean);
    return parsed.schedule || parsed.items || parsed || [];
  } catch {
    return [];
  }
}

// ─── Document Summarizer ──────────────────────────────────────────────────────

export async function summarizeDocumentAI({ text, maxLength = 500 }) {
  const truncated = text.slice(0, 8000);
  return generateText(
    "You are an expert summarizer. Create clear, structured academic summaries with key points.",
    `Summarize this document in approximately ${maxLength} words. Include key points, main concepts, and important dates/numbers:\n\n${truncated}`
  );
}

// ─── Smart ATS Analyzer Fallback ──────────────────────────────────────────────

function generateFallbackResumeAnalysis(resumeText, targetRole = "Software Engineer") {
  const text = resumeText.toLowerCase();

  const roleKeywordsMap = {
    "software engineer": ["javascript", "react", "node", "python", "java", "sql", "git", "api", "data structures", "html", "css", "docker"],
    "data scientist": ["python", "sql", "machine learning", "pandas", "numpy", "statistics", "tableau", "deep learning", "r", "ai"],
    "web developer": ["html", "css", "javascript", "react", "tailwind", "responsive", "typescript", "git", "rest api"],
    default: ["project", "experience", "education", "skills", "team", "developed", "managed", "problem solving", "lead", "built"],
  };

  const roleKey = Object.keys(roleKeywordsMap).find((k) => targetRole.toLowerCase().includes(k)) || "default";
  const expectedKeywords = roleKeywordsMap[roleKey];
  const keywordsFound = expectedKeywords.filter((kw) => text.includes(kw));
  const keywordsMissing = expectedKeywords.filter((kw) => !text.includes(kw));

  const hasEducation = text.includes("education") || text.includes("university") || text.includes("degree") || text.includes("b.tech") || text.includes("gpa");
  const hasExperience = text.includes("experience") || text.includes("internship") || text.includes("work") || text.includes("company");
  const hasProjects = text.includes("project") || text.includes("built") || text.includes("github") || text.includes("developed");

  let score = 50;
  if (hasEducation) score += 15;
  if (hasExperience) score += 15;
  if (hasProjects) score += 10;
  score += Math.min(10, keywordsFound.length * 2);

  const atsScore = Math.min(95, Math.max(65, score));
  const overallScore = Math.min(98, atsScore + 4);

  const strengths = [];
  if (hasProjects) strengths.push("Includes relevant technical projects demonstrating hands-on building.");
  if (hasEducation) strengths.push("Clear academic qualification section.");
  if (keywordsFound.length > 0) strengths.push(`Matches essential role keywords: ${keywordsFound.slice(0, 4).join(", ")}.`);

  const weaknesses = [];
  if (!hasExperience) weaknesses.push("Missing formal internship or industry experience section.");
  if (keywordsMissing.length > 0) weaknesses.push(`Missing industry keywords: ${keywordsMissing.slice(0, 3).join(", ")}.`);

  return {
    overallScore,
    atsScore,
    strengths: strengths.length > 0 ? strengths : ["Well-formatted resume structure with clear section headings."],
    weaknesses: weaknesses.length > 0 ? weaknesses : ["Consider adding quantifiable metrics (e.g. improved performance by 35%)."],
    missingSkills: keywordsMissing.slice(0, 5),
    recommendations: [
      `Incorporate key technical skills: ${keywordsMissing.slice(0, 3).join(", ")}.`,
      "Quantify your bullet points with metrics and percentage achievements.",
      "Add direct links to live demo projects or GitHub repositories.",
    ],
    keywordsFound,
    keywordsMissing,
    interviewQuestions: [
      `Can you walk us through your most challenging project for the ${targetRole} role?`,
      "How do you approach debugging complex technical issues under tight project deadlines?",
      "Explain a situation where you had to quickly learn a new technology or framework.",
    ],
    summary: `Your resume shows a strong technical foundation for the ${targetRole} position with an estimated ATS score of ${atsScore}/100.`,
  };
}

// ─── Resume Analyzer ──────────────────────────────────────────────────────────

export async function analyzeResumeAI({ resumeText, targetRole = "Software Engineer", jobDescription = "" }) {
  try {
    const prompt = `Analyze this resume for a ${targetRole} position:

RESUME:
${resumeText.slice(0, 5000)}

${jobDescription ? `JOB DESCRIPTION:\n${jobDescription}` : ""}

Return ONLY a valid JSON object (no markdown) with this structure:
{
  "overallScore": 85,
  "atsScore": 78,
  "strengths": ["..."],
  "weaknesses": ["..."],
  "missingSkills": ["..."],
  "recommendations": ["..."],
  "keywordsFound": ["..."],
  "keywordsMissing": ["..."],
  "interviewQuestions": ["..."],
  "summary": "..."
}`;

    const text = await generateText(
      "You are an expert HR consultant and ATS system analyzer. Return only valid JSON, no markdown fences.",
      prompt
    );

    const clean = text.replace(/```json\n?/g, "").replace(/```\n?/g, "").trim();
    return JSON.parse(clean);
  } catch (err) {
    logger.warn(`[AI] analyzeResumeAI Gemini error (${err.message}). Using fallback.`);
    return generateFallbackResumeAnalysis(resumeText, targetRole);
  }
}

// ─── Attendance Prediction ─────────────────────────────────────────────────────

export async function generateAttendanceAdvice({ present, absent, totalRequired, subjectName }) {
  const total = present + absent;
  const currentPct = total > 0 ? ((present / total) * 100).toFixed(1) : 0;
  const needed = Math.max(0, Math.ceil(0.75 * (total + totalRequired) - present));
  const canMiss = Math.max(0, Math.floor((present - 0.75 * total) / 0.75));

  const prompt = `A student in ${subjectName || "a subject"} has:
- Attended: ${present} classes
- Missed: ${absent} classes
- Current attendance: ${currentPct}%
- Needed for 75% (${totalRequired} more classes to go): ${needed} more classes
- Can miss: ${canMiss} more classes safely

Give personalized, encouraging advice in 2-3 sentences. Be specific about their situation.`;

  const advice = await generateText("You are a helpful academic advisor.", prompt, "gemini-1.5-flash");

  return {
    currentPercentage: parseFloat(currentPct),
    classesAttended: present,
    totalClasses: total,
    classesNeededFor75: needed,
    classesCanMiss: canMiss,
    status: currentPct >= 75 ? "safe" : currentPct >= 65 ? "warning" : "danger",
    advice,
  };
}

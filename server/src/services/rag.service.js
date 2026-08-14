/**
 * RAG Service — Document processing pipeline
 * Handles: text extraction → chunking → embedding → ChromaDB storage
 */
import { GoogleGenerativeAIEmbeddings } from "@langchain/google-genai";
import { RecursiveCharacterTextSplitter } from "@langchain/textsplitters";
import { ChromaClient } from "chromadb";
import { PDFParse } from "pdf-parse";
import mammoth from "mammoth";
import DocumentChunk from "../models/DocumentChunk.js";
import Document from "../models/Document.js";
import logger from "../utils/logger.js";

// ─── ChromaDB client ──────────────────────────────────────────────────────────
const CHROMA_URL = process.env.CHROMA_URL || "http://localhost:8000";
const COLLECTION_NAME = "campusgpt_documents";

let chromaClient = null;
let collection = null;

async function getChromaCollection() {
  if (collection) return collection;
  try {
    chromaClient = new ChromaClient({ path: CHROMA_URL });
    collection = await chromaClient.getOrCreateCollection({
      name: COLLECTION_NAME,
      metadata: { description: "CampusGPT university documents" },
    });
    logger.info("ChromaDB collection ready");
    return collection;
  } catch (err) {
    logger.warn(`ChromaDB unavailable: ${err.message}. Falling back to MongoDB cosine search.`);
    return null;
  }
}

// ─── Text Extraction ──────────────────────────────────────────────────────────

/**
 * Extract text from file buffer based on mime type
 * @param {Buffer} buffer
 * @param {string} mimeType
 * @returns {Promise<string>}
 */
export async function extractText(buffer, mimeType) {
  if (mimeType === "application/pdf" || mimeType.includes("pdf")) {
    const parser = new PDFParse({ data: buffer });
    const data = await parser.getText();
    return data.text;
  }

  if (
    mimeType === "application/vnd.openxmlformats-officedocument.wordprocessingml.document" ||
    mimeType.includes("word")
  ) {
    const result = await mammoth.extractRawText({ buffer });
    return result.value;
  }

  if (mimeType === "text/plain") {
    return buffer.toString("utf-8");
  }

  // For unsupported types, return empty string (OCR can be added later)
  logger.warn(`Text extraction not supported for mimeType: ${mimeType}`);
  return "";
}

// ─── Text Chunking ────────────────────────────────────────────────────────────

const splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 800,
  chunkOverlap: 150,
  separators: ["\n\n", "\n", ". ", "! ", "? ", " ", ""],
});

/**
 * Split text into overlapping chunks
 * @param {string} text
 * @returns {Promise<string[]>}
 */
export async function chunkText(text) {
  const chunks = await splitter.splitText(text);
  return chunks.filter((c) => c.trim().length > 50); // remove tiny chunks
}

// ─── Embedding ────────────────────────────────────────────────────────────────

const embeddingsModel = new GoogleGenerativeAIEmbeddings({
  apiKey: process.env.GEMINI_API_KEY,
  modelName: "text-embedding-004",
});

/**
 * Generate embeddings for an array of texts
 * @param {string[]} texts
 * @returns {Promise<number[][]>}
 */
export async function generateEmbeddings(texts) {
  return embeddingsModel.embedDocuments(texts);
}

// ─── Full Processing Pipeline ─────────────────────────────────────────────────

/**
 * Process a document: extract → chunk → embed → store
 * @param {Object} params
 * @param {string} params.documentId - MongoDB Document._id
 * @param {Buffer} params.buffer - File buffer
 * @param {string} params.mimeType
 * @param {Object} params.metadata - {title, department, subject, category, academicYear}
 */
export async function processDocument({ documentId, buffer, mimeType, metadata }) {
  const doc = await Document.findById(documentId);
  if (!doc) throw new Error("Document not found");

  try {
    await Document.findByIdAndUpdate(documentId, { processingStatus: "processing" });

    // 1. Extract text
    logger.info(`[RAG] Extracting text from document: ${documentId}`);
    const rawText = await extractText(buffer, mimeType);

    if (!rawText || rawText.trim().length < 20) {
      await Document.findByIdAndUpdate(documentId, {
        processingStatus: "failed",
        processingError: "No text could be extracted from this document.",
      });
      return;
    }

    // 2. Chunk
    logger.info(`[RAG] Chunking document: ${documentId}`);
    const chunks = await chunkText(rawText);
    logger.info(`[RAG] Generated ${chunks.length} chunks`);

    // 3. Generate embeddings
    logger.info(`[RAG] Generating embeddings for ${chunks.length} chunks`);
    const embeddings = await generateEmbeddings(chunks);

    // 4. Delete old chunks for this document
    await DocumentChunk.deleteMany({ document: documentId });

    // 5. Store in MongoDB
    const chunkDocs = chunks.map((content, i) => ({
      document: documentId,
      content,
      embedding: embeddings[i],
      chunkIndex: i,
      metadata: {
        documentTitle: metadata.title || doc.title,
        department: metadata.department || doc.department?.toString(),
        subject: metadata.subject || doc.subject,
        academicYear: metadata.academicYear || doc.academicYear,
        category: metadata.category || doc.category,
      },
    }));

    const savedChunks = await DocumentChunk.insertMany(chunkDocs);
    logger.info(`[RAG] Saved ${savedChunks.length} chunks to MongoDB`);

    // 6. Store in ChromaDB (if available)
    const col = await getChromaCollection();
    if (col) {
      const ids = savedChunks.map((c) => c._id.toString());
      const metadatas = savedChunks.map((c) => ({
        documentId: documentId.toString(),
        documentTitle: c.metadata.documentTitle || "",
        department: c.metadata.department || "",
        subject: c.metadata.subject || "",
        category: c.metadata.category || "",
        chunkIndex: c.chunkIndex,
      }));

      await col.upsert({
        ids,
        embeddings,
        documents: chunks,
        metadatas,
      });
      logger.info(`[RAG] Upserted ${chunks.length} chunks to ChromaDB`);

      // Update chunks with chromaId
      await Promise.all(
        savedChunks.map((c, i) =>
          DocumentChunk.findByIdAndUpdate(c._id, { chromaId: ids[i] })
        )
      );
    }

    // 7. Mark as processed
    await Document.findByIdAndUpdate(documentId, {
      processingStatus: "processed",
      chunkCount: chunks.length,
      processedAt: new Date(),
    });

    logger.info(`[RAG] ✅ Document ${documentId} fully processed (${chunks.length} chunks)`);
  } catch (err) {
    logger.error(`[RAG] Processing failed for ${documentId}: ${err.message}`);
    await Document.findByIdAndUpdate(documentId, {
      processingStatus: "failed",
      processingError: err.message,
    });
    throw err;
  }
}

// ─── Keyword Search Fallback ──────────────────────────────────────────────────

export async function keywordSearch(query, filters = {}, topK = 5) {
  try {
    const terms = query.toLowerCase().split(/\s+/).filter((t) => t.length > 2);
    const queryObj = {};
    if (filters.department) queryObj["metadata.department"] = filters.department;
    if (filters.documentId) queryObj.document = filters.documentId;
    if (terms.length > 0) {
      queryObj.content = { $regex: new RegExp(terms.join("|"), "i") };
    }

    const chunks = await DocumentChunk.find(queryObj).limit(topK * 2);
    return chunks
      .map((c) => ({
        content: c.content,
        metadata: c.metadata,
        score: 0.85,
        chunkId: c._id,
      }))
      .slice(0, topK);
  } catch (err) {
    logger.warn(`Keyword search error: ${err.message}`);
    return [];
  }
}

// ─── Semantic Search ──────────────────────────────────────────────────────────

/**
 * Search for relevant chunks given a query
 * @param {string} query
 * @param {Object} filters - {department, subject, category}
 * @param {number} topK
 * @returns {Promise<Array<{content: string, metadata: object, score: number}>>}
 */
export async function semanticSearch(query, filters = {}, topK = 5) {
  try {
    const queryEmbedding = await embeddingsModel.embedQuery(query);

    // Try ChromaDB first
    const col = await getChromaCollection();
    if (col) {
      const where = {};
      if (filters.department) where.department = filters.department;
      if (filters.subject) where.subject = filters.subject;
      if (filters.category) where.category = filters.category;
      if (filters.documentId) where.documentId = filters.documentId.toString();

      const results = await col.query({
        queryEmbeddings: [queryEmbedding],
        nResults: topK,
        ...(Object.keys(where).length > 0 ? { where } : {}),
      });

      if (results.documents?.[0]?.length > 0) {
        return results.documents[0].map((content, i) => ({
          content,
          metadata: results.metadatas[0][i] || {},
          score: results.distances ? 1 - results.distances[0][i] : 1,
        }));
      }
    }

    // Fallback: MongoDB cosine similarity
    logger.info("[RAG] Using MongoDB fallback for semantic search");
    const queryObj = {};
    if (filters.department) queryObj["metadata.department"] = filters.department;
    if (filters.documentId) queryObj.document = filters.documentId;
    const chunks = await DocumentChunk.find(queryObj).select("+embedding").limit(1000);

    const cosineSimilarity = (a, b) => {
      const dot = a.reduce((sum, val, i) => sum + val * b[i], 0);
      const magA = Math.sqrt(a.reduce((sum, val) => sum + val * val, 0));
      const magB = Math.sqrt(b.reduce((sum, val) => sum + val * val, 0));
      return dot / (magA * magB);
    };

    const scored = chunks
      .filter((c) => c.embedding?.length > 0)
      .map((c) => ({
        content: c.content,
        metadata: c.metadata,
        score: cosineSimilarity(queryEmbedding, c.embedding),
        chunkId: c._id,
      }))
      .sort((a, b) => b.score - a.score)
      .slice(0, topK);

    return scored;
  } catch (err) {
    logger.warn(`[RAG] Vector search unavailable (${err.message}). Using keyword search fallback.`);
    return keywordSearch(query, filters, topK);
  }
}

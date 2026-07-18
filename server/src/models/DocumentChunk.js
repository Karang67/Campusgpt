import mongoose from "mongoose";

const chunkSchema = new mongoose.Schema(
  {
    document: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Document",
      required: true,
      index: true,
    },
    content: {
      type: String,
      required: true,
    },
    embedding: {
      type: [Number], // stored for fallback cosine search if ChromaDB is unavailable
      select: false,
    },
    chunkIndex: { type: Number, required: true },
    pageNumber: { type: Number },
    tokenCount: { type: Number },
    metadata: {
      documentTitle: String,
      department: String,
      subject: String,
      academicYear: String,
      category: String,
    },
    chromaId: { type: String }, // reference to ChromaDB id
  },
  { timestamps: true }
);

chunkSchema.index({ document: 1, chunkIndex: 1 });

const DocumentChunk = mongoose.model("DocumentChunk", chunkSchema);
export default DocumentChunk;

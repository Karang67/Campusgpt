import mongoose from "mongoose";

const citationSchema = new mongoose.Schema({
  documentId: { type: mongoose.Schema.Types.ObjectId, ref: "Document" },
  documentTitle: String,
  pageNumber: Number,
  chunkIndex: Number,
  excerpt: String,
  confidence: Number,
});

const messageSchema = new mongoose.Schema(
  {
    role: { type: String, enum: ["user", "assistant", "system"], required: true },
    content: { type: String, required: true },
    citations: [citationSchema],
    audioUrl: { type: String },
    isVoice: { type: Boolean, default: false },
    tokens: { type: Number },
    model: { type: String },
    processingTime: { type: Number }, // ms
  },
  { timestamps: true }
);

const chatSessionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: {
      type: String,
      default: "New Chat",
      trim: true,
    },
    messages: [messageSchema],
    context: {
      department: { type: mongoose.Schema.Types.ObjectId, ref: "Department" },
      subject: String,
      semester: Number,
    },
    model: { type: String, default: "gpt-4o-mini" },
    totalTokens: { type: Number, default: 0 },
    isArchived: { type: Boolean, default: false },
    isPinned: { type: Boolean, default: false },
    lastMessageAt: { type: Date },
    messageCount: { type: Number, default: 0 },
  },
  { timestamps: true }
);

chatSessionSchema.index({ user: 1, updatedAt: -1 });
chatSessionSchema.index({ user: 1, isArchived: 1 });

const ChatSession = mongoose.model("ChatSession", chatSessionSchema);
export default ChatSession;

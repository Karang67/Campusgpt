import mongoose from "mongoose";

const studyTaskSchema = new mongoose.Schema({
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  date: { type: Date, required: true },
  duration: { type: Number, default: 60 }, // minutes
  completed: { type: Boolean, default: false },
  priority: { type: String, enum: ["low", "medium", "high"], default: "medium" },
});

const studyPlanSchema = new mongoose.Schema(
  {
    student: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    title: { type: String, required: true, trim: true },
    subjects: [
      {
        name: { type: String, required: true },
        totalTopics: { type: Number, default: 0 },
        completedTopics: { type: Number, default: 0 },
        weightage: { type: Number, default: 1 },
      },
    ],
    examDate: { type: Date },
    startDate: { type: Date, default: Date.now },
    schedule: [studyTaskSchema],
    dailyStudyHours: { type: Number, default: 4 },
    aiGenerated: { type: Boolean, default: false },
    generationPrompt: { type: String },
    isActive: { type: Boolean, default: true },
  },
  { timestamps: true }
);

studyPlanSchema.index({ student: 1 });

const StudyPlan = mongoose.model("StudyPlan", studyPlanSchema);
export default StudyPlan;

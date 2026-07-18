import React, { useState, useEffect } from "react";
import { Calendar, Plus, Brain, Trash2, CheckCircle, Clock, BookOpen, Loader2, ChevronDown, ChevronUp } from "lucide-react";
import { aiApi } from "../../services/api.js";
import toast from "react-hot-toast";

const COLORS = {
  safe: "text-emerald-400 bg-emerald-500/10 border-emerald-500/20",
  warning: "text-amber-400 bg-amber-500/10 border-amber-500/20",
  danger: "text-red-400 bg-red-500/10 border-red-500/20",
};

export default function StudyPlanner() {
  const [plans, setPlans] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isGenerating, setIsGenerating] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [expandedPlan, setExpandedPlan] = useState(null);
  const [form, setForm] = useState({
    title: "",
    examDate: "",
    dailyHours: 4,
    subjects: [{ name: "", weightage: 1 }],
  });

  useEffect(() => {
    loadPlans();
  }, []);

  const loadPlans = async () => {
    try {
      const res = await aiApi.getStudyPlans();
      setPlans(res.data.data.plans);
    } catch {
      toast.error("Failed to load study plans");
    } finally {
      setIsLoading(false);
    }
  };

  const addSubject = () => {
    setForm((prev) => ({ ...prev, subjects: [...prev.subjects, { name: "", weightage: 1 }] }));
  };

  const updateSubject = (idx, field, value) => {
    const updated = [...form.subjects];
    updated[idx][field] = value;
    setForm((prev) => ({ ...prev, subjects: updated }));
  };

  const removeSubject = (idx) => {
    setForm((prev) => ({ ...prev, subjects: prev.subjects.filter((_, i) => i !== idx) }));
  };

  const handleGenerate = async () => {
    if (!form.examDate || form.subjects.filter((s) => s.name).length === 0) {
      toast.error("Please fill in exam date and at least one subject");
      return;
    }
    setIsGenerating(true);
    try {
      const res = await aiApi.generateStudyPlan({
        title: form.title || `Study Plan — ${new Date(form.examDate).toDateString()}`,
        examDate: form.examDate,
        dailyHours: form.dailyHours,
        subjects: form.subjects.filter((s) => s.name),
      });
      toast.success("Study plan generated!");
      await loadPlans();
      setShowForm(false);
      setForm({ title: "", examDate: "", dailyHours: 4, subjects: [{ name: "", weightage: 1 }] });
    } catch (err) {
      toast.error("Failed to generate plan: " + (err.response?.data?.message || err.message));
    } finally {
      setIsGenerating(false);
    }
  };

  const deletePlan = async (id) => {
    try {
      await aiApi.deleteStudyPlan(id);
      setPlans((prev) => prev.filter((p) => p._id !== id));
      toast.success("Plan deleted");
    } catch {
      toast.error("Failed to delete plan");
    }
  };

  const priorityColors = {
    high: "text-red-400 border-red-500/30 bg-red-500/5",
    medium: "text-amber-400 border-amber-500/30 bg-amber-500/5",
    low: "text-emerald-400 border-emerald-500/30 bg-emerald-500/5",
  };

  return (
    <div className="space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
            <Calendar className="h-8 w-8 text-indigo-400" />
            Study Planner
          </h2>
          <p className="text-gray-400 mt-1">AI-generated personalized study schedules for your exams</p>
        </div>
        <button
          onClick={() => setShowForm(!showForm)}
          className="flex items-center gap-2 px-5 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition shadow-lg shadow-indigo-600/20"
        >
          <Plus className="h-4 w-4" /> Generate Plan
        </button>
      </div>

      {/* Generate form */}
      {showForm && (
        <div className="bg-[#0f0f1a] border border-white/8 rounded-2xl p-6 space-y-5">
          <div className="flex items-center gap-2 mb-2">
            <Brain className="h-5 w-5 text-indigo-400" />
            <h3 className="font-bold">Create AI Study Plan</h3>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="md:col-span-1">
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Plan Title (optional)</label>
              <input
                type="text"
                value={form.title}
                onChange={(e) => setForm((p) => ({ ...p, title: e.target.value }))}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                placeholder="e.g. MCA Sem 3 Final Exam"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Exam Date *</label>
              <input
                type="date"
                value={form.examDate}
                onChange={(e) => setForm((p) => ({ ...p, examDate: e.target.value }))}
                min={new Date().toISOString().split("T")[0]}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">Daily Study Hours</label>
              <input
                type="number"
                value={form.dailyHours}
                onChange={(e) => setForm((p) => ({ ...p, dailyHours: parseInt(e.target.value) }))}
                min={1} max={12}
                className="w-full bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
              />
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-3">
              <label className="text-xs font-semibold text-gray-400 uppercase tracking-wider">Subjects *</label>
              <button onClick={addSubject} className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition">
                <Plus className="h-3.5 w-3.5" /> Add Subject
              </button>
            </div>
            <div className="space-y-2">
              {form.subjects.map((s, i) => (
                <div key={i} className="flex gap-2">
                  <input
                    type="text"
                    value={s.name}
                    onChange={(e) => updateSubject(i, "name", e.target.value)}
                    className="flex-1 bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                    placeholder={`Subject ${i + 1} name`}
                  />
                  <select
                    value={s.weightage}
                    onChange={(e) => updateSubject(i, "weightage", parseInt(e.target.value))}
                    className="bg-[#07070f] border border-white/10 rounded-xl px-3 py-2.5 text-sm focus:outline-none focus:border-indigo-500 transition"
                  >
                    <option value={1}>Low priority</option>
                    <option value={2}>Medium</option>
                    <option value={3}>High priority</option>
                  </select>
                  {form.subjects.length > 1 && (
                    <button onClick={() => removeSubject(i)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <button
            onClick={handleGenerate}
            disabled={isGenerating}
            className="w-full py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl font-semibold text-sm transition flex items-center justify-center gap-2 disabled:opacity-60"
          >
            {isGenerating ? <><Loader2 className="h-4 w-4 animate-spin" /> Generating with AI...</> : <><Brain className="h-4 w-4" /> Generate My Study Plan</>}
          </button>
        </div>
      )}

      {/* Plans list */}
      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-indigo-400 animate-spin" />
        </div>
      ) : plans.length === 0 ? (
        <div className="text-center py-16 bg-[#0f0f1a] border border-white/5 rounded-2xl">
          <Calendar className="h-12 w-12 text-gray-600 mx-auto mb-3" />
          <p className="text-gray-400">No study plans yet. Generate your first AI plan!</p>
        </div>
      ) : (
        <div className="space-y-4">
          {plans.map((plan) => {
            const daysLeft = Math.ceil((new Date(plan.examDate) - new Date()) / (1000 * 60 * 60 * 24));
            const isExpanded = expandedPlan === plan._id;
            return (
              <div key={plan._id} className="bg-[#0f0f1a] border border-white/5 rounded-2xl overflow-hidden">
                <div className="p-5 flex items-center justify-between">
                  <div className="flex items-start gap-4">
                    <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center shrink-0">
                      <BookOpen className="h-5 w-5 text-indigo-400" />
                    </div>
                    <div>
                      <h3 className="font-bold">{plan.title}</h3>
                      <div className="flex items-center gap-3 mt-1 text-xs text-gray-400">
                        <span className="flex items-center gap-1"><Calendar className="h-3.5 w-3.5" /> Exam: {new Date(plan.examDate).toDateString()}</span>
                        <span className={`px-2 py-0.5 rounded-md border font-semibold ${daysLeft > 7 ? "text-emerald-400 bg-emerald-500/10 border-emerald-500/20" : daysLeft > 3 ? "text-amber-400 bg-amber-500/10 border-amber-500/20" : "text-red-400 bg-red-500/10 border-red-500/20"}`}>
                          {daysLeft > 0 ? `${daysLeft} days left` : "Exam passed"}
                        </span>
                        <span>{plan.schedule?.length || 0} tasks scheduled</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => deletePlan(plan._id)} className="p-2 text-red-400 hover:bg-red-500/10 rounded-xl transition">
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      onClick={() => setExpandedPlan(isExpanded ? null : plan._id)}
                      className="p-2 text-gray-400 hover:text-white hover:bg-white/5 rounded-xl transition"
                    >
                      {isExpanded ? <ChevronUp className="h-4 w-4" /> : <ChevronDown className="h-4 w-4" />}
                    </button>
                  </div>
                </div>

                {isExpanded && plan.schedule?.length > 0 && (
                  <div className="border-t border-white/5 p-5">
                    <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">Schedule</p>
                    <div className="space-y-2 max-h-80 overflow-y-auto pr-1">
                      {plan.schedule.map((task, i) => (
                        <div key={i} className="flex items-center gap-3 p-3 bg-white/[0.02] border border-white/5 rounded-xl">
                          <span className="text-xs text-gray-500 w-20 shrink-0">{new Date(task.date).toLocaleDateString("en-IN", { day: "numeric", month: "short" })}</span>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium truncate">{task.topic}</p>
                            <p className="text-xs text-gray-500">{task.subject}</p>
                          </div>
                          <div className="flex items-center gap-2">
                            <span className="text-xs text-gray-500 flex items-center gap-1"><Clock className="h-3 w-3" />{task.duration}m</span>
                            <span className={`text-[10px] px-2 py-0.5 rounded-md border font-semibold ${priorityColors[task.priority] || priorityColors.medium}`}>
                              {task.priority}
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

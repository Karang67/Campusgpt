import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import {
  MessageSquare, Calendar, GraduationCap, TrendingUp,
  BookOpen, FileText, Search, Bell, Clock, Zap,
  ChevronRight, Sparkles, Target, Star, Activity,
  ArrowUpRight, Brain, Mic, BarChart3,
} from "lucide-react";

const GREETING_BY_HOUR = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const StatCard = ({ icon: Icon, label, value, sub, color, gradient }) => (
  <div className={`relative overflow-hidden rounded-2xl border border-white/5 bg-[#0f0f1a] p-5 group hover:border-white/10 transition-all duration-300`}>
    <div className={`absolute inset-0 bg-gradient-to-br ${gradient} opacity-0 group-hover:opacity-5 transition-opacity duration-300`} />
    <div className="relative z-10">
      <div className={`h-10 w-10 rounded-xl ${color} flex items-center justify-center mb-4`}>
        <Icon className="h-5 w-5" />
      </div>
      <p className="text-2xl font-extrabold tracking-tight">{value}</p>
      <p className="text-sm font-medium text-gray-300 mt-0.5">{label}</p>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  </div>
);

const QuickActionCard = ({ to, icon: Icon, title, desc, accent }) => (
  <Link
    to={to}
    className={`group flex items-start gap-4 p-5 rounded-2xl bg-[#0f0f1a] border border-white/5 hover:border-${accent}-500/30 hover:bg-[#13131f] transition-all duration-200 cursor-pointer`}
  >
    <div className={`h-11 w-11 rounded-xl bg-${accent}-500/10 border border-${accent}-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform duration-200`}>
      <Icon className={`h-5 w-5 text-${accent}-400`} />
    </div>
    <div className="flex-1 min-w-0">
      <h3 className="font-semibold text-white text-sm">{title}</h3>
      <p className="text-xs text-gray-400 mt-0.5 leading-relaxed">{desc}</p>
    </div>
    <ArrowUpRight className="h-4 w-4 text-gray-600 group-hover:text-gray-300 transition flex-shrink-0 mt-0.5" />
  </Link>
);

const AITipCard = ({ tips }) => {
  const [idx, setIdx] = useState(0);
  useEffect(() => {
    const t = setInterval(() => setIdx((i) => (i + 1) % tips.length), 5000);
    return () => clearInterval(t);
  }, [tips.length]);
  return (
    <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-indigo-600/20 via-purple-600/15 to-pink-600/10 border border-indigo-500/20 p-5">
      <div className="absolute top-0 right-0 h-32 w-32 bg-indigo-500/5 rounded-full -translate-y-8 translate-x-8" />
      <div className="flex items-start gap-3">
        <div className="h-8 w-8 rounded-lg bg-indigo-500/20 border border-indigo-500/30 flex items-center justify-center flex-shrink-0 mt-0.5">
          <Sparkles className="h-4 w-4 text-indigo-400" />
        </div>
        <div>
          <p className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-1">AI Study Tip</p>
          <p className="text-sm text-gray-300 leading-relaxed transition-all">{tips[idx]}</p>
        </div>
      </div>
      <div className="flex gap-1.5 mt-4">
        {tips.map((_, i) => (
          <button
            key={i}
            onClick={() => setIdx(i)}
            className={`h-1 rounded-full transition-all duration-300 ${i === idx ? "w-6 bg-indigo-400" : "w-1.5 bg-white/20"}`}
          />
        ))}
      </div>
    </div>
  );
};

const AI_TIPS = [
  "Space out your revision sessions using spaced repetition — review material after 1 day, 3 days, 1 week, then 2 weeks.",
  "Use the Feynman Technique: explain a concept in simple words to truly understand it.",
  "The Pomodoro method (25 min focus + 5 min break) can increase study efficiency by up to 40%.",
  "Active recall beats passive reading. Close your notes and try to recall key points from memory.",
  "Sleep is memory consolidation time. Never skip sleep before an exam — it's part of studying.",
];

const RECENT_ACTIVITY = [
  { icon: MessageSquare, label: "Asked AI about Operating Systems", time: "2h ago", color: "text-indigo-400" },
  { icon: FileText, label: "Viewed Syllabus — Data Structures", time: "4h ago", color: "text-purple-400" },
  { icon: Calendar, label: "Generated study plan for finals", time: "Yesterday", color: "text-pink-400" },
  { icon: TrendingUp, label: "Checked attendance for DBMS", time: "2 days ago", color: "text-emerald-400" },
];

export default function StudentDashboard() {
  const { user } = useAuthStore();
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  const stats = [
    { icon: BookOpen, label: "Documents Available", value: "124", sub: "Across all subjects", color: "bg-indigo-500/10 text-indigo-400", gradient: "from-indigo-500 to-purple-600" },
    { icon: MessageSquare, label: "AI Queries Today", value: "7", sub: "12 remaining (free tier)", color: "bg-purple-500/10 text-purple-400", gradient: "from-purple-500 to-pink-600" },
    { icon: TrendingUp, label: "Avg Attendance", value: "82%", sub: "Above 75% threshold", color: "bg-emerald-500/10 text-emerald-400", gradient: "from-emerald-500 to-teal-600" },
    { icon: Target, label: "Study Plans Active", value: "3", sub: "Next: OS exam in 5 days", color: "bg-orange-500/10 text-orange-400", gradient: "from-orange-500 to-red-600" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500 mb-1">{today}</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {GREETING_BY_HOUR()},{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
              {user?.name?.split(" ")[0] || "Student"} 👋
            </span>
          </h1>
          <p className="text-gray-400 mt-1.5 text-sm">
            Your AI-powered campus portal is ready. What would you like to do today?
          </p>
        </div>
        <Link
          to="/chat"
          className="flex items-center gap-2.5 px-5 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all duration-200 group self-start"
        >
          <Brain className="h-4 w-4 group-hover:scale-110 transition-transform" />
          Ask AI Anything
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* AI Tip */}
      <AITipCard tips={AI_TIPS} />

      {/* Quick Actions */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold">Quick Actions</h2>
          <Link to="/documents" className="text-xs text-indigo-400 hover:text-indigo-300 transition flex items-center gap-1">
            Browse all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          <QuickActionCard to="/chat" icon={MessageSquare} title="AI Assistant" desc="Ask questions about syllabi, notes, exams & guidelines in real-time." accent="indigo" />
          <QuickActionCard to="/pdf-chat" icon={FileText} title="PDF Chat" desc="Upload any PDF and have a conversation with its content directly." accent="purple" />
          <QuickActionCard to="/documents" icon={BookOpen} title="Study Materials" desc="Browse all department notes, circulars, and exam documents." accent="blue" />
          <QuickActionCard to="/attendance" icon={TrendingUp} title="Attendance Advisor" desc="Calculate how many classes you can miss and stay above threshold." accent="emerald" />
          <QuickActionCard to="/planner" icon={Calendar} title="AI Study Planner" desc="Generate structured revision calendars based on exam dates." accent="pink" />
          <QuickActionCard to="/placement" icon={GraduationCap} title="Placement Assistant" desc="Analyze your resume, run mock interviews, and see skill roadmaps." accent="orange" />
        </div>
      </div>

      {/* Bottom Row: Activity + Search */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-gray-400" />
              <h3 className="font-semibold">Recent Activity</h3>
            </div>
          </div>
          <div className="space-y-3">
            {RECENT_ACTIVITY.map((a, i) => {
              const Icon = a.icon;
              return (
                <div key={i} className="flex items-start gap-3 group">
                  <div className="h-8 w-8 rounded-lg bg-white/5 flex items-center justify-center flex-shrink-0">
                    <Icon className={`h-4 w-4 ${a.color}`} />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm text-gray-300 truncate">{a.label}</p>
                    <div className="flex items-center gap-1.5 mt-0.5">
                      <Clock className="h-3 w-3 text-gray-600" />
                      <span className="text-xs text-gray-500">{a.time}</span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Quick Search + Trending */}
        <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center gap-2 mb-4">
            <Search className="h-4 w-4 text-gray-400" />
            <h3 className="font-semibold">Quick Search</h3>
          </div>
          <Link
            to="/search"
            className="flex items-center gap-3 w-full bg-[#07070f] border border-white/10 rounded-xl px-4 py-3 text-sm text-gray-500 hover:border-indigo-500/40 transition mb-5 group"
          >
            <Search className="h-4 w-4 text-gray-600 group-hover:text-indigo-400 transition" />
            Search documents, notes, subjects...
          </Link>
          <div>
            <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3 flex items-center gap-1.5">
              <Star className="h-3.5 w-3.5" /> Trending Topics
            </p>
            <div className="flex flex-wrap gap-2">
              {["Operating Systems", "DBMS Notes", "Data Structures", "Exam Syllabus 2025", "CN Lab Manual", "ML Algorithms"].map((tag) => (
                <Link
                  key={tag}
                  to={`/search?q=${encodeURIComponent(tag)}`}
                  className="px-3 py-1.5 bg-white/5 hover:bg-indigo-500/10 border border-white/8 hover:border-indigo-500/30 rounded-full text-xs text-gray-400 hover:text-indigo-300 transition"
                >
                  {tag}
                </Link>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

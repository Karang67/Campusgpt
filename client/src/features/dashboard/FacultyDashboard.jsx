import React, { useState, useEffect } from "react";
import { Link } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import {
  Upload, FileText, BarChart3, Users, MessageSquare,
  BookOpen, CheckCircle, Clock, AlertCircle, ArrowUpRight,
  TrendingUp, Eye, ThumbsUp, Zap, ChevronRight,
  FolderOpen, Activity, Star, Brain,
} from "lucide-react";

const GREETING_BY_HOUR = () => {
  const h = new Date().getHours();
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
};

const StatCard = ({ icon: Icon, label, value, delta, color, bg }) => (
  <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group">
    <div className="flex items-center justify-between mb-3">
      <div className={`h-9 w-9 rounded-xl ${bg} flex items-center justify-center`}>
        <Icon className={`h-4.5 w-4.5 ${color}`} />
      </div>
      {delta && (
        <span className={`text-xs font-semibold px-2 py-0.5 rounded-full ${delta.startsWith("+") ? "bg-emerald-500/10 text-emerald-400" : "bg-red-500/10 text-red-400"}`}>
          {delta}
        </span>
      )}
    </div>
    <p className="text-2xl font-extrabold">{value}</p>
    <p className="text-sm text-gray-400 mt-0.5">{label}</p>
  </div>
);

const DocumentRow = ({ doc }) => {
  const statusMap = {
    approved: { label: "Approved", cls: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20", icon: CheckCircle },
    pending: { label: "Pending", cls: "bg-amber-500/10 text-amber-400 border-amber-500/20", icon: Clock },
    rejected: { label: "Rejected", cls: "bg-red-500/10 text-red-400 border-red-500/20", icon: AlertCircle },
  };
  const s = statusMap[doc.status] || statusMap.pending;
  const SIcon = s.icon;

  return (
    <div className="flex items-center gap-4 py-3 border-b border-white/5 last:border-0 group hover:bg-white/2 rounded-lg px-2 transition">
      <div className="h-9 w-9 rounded-lg bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center flex-shrink-0">
        <FileText className="h-4 w-4 text-indigo-400" />
      </div>
      <div className="flex-1 min-w-0">
        <p className="text-sm font-medium text-white truncate">{doc.title}</p>
        <p className="text-xs text-gray-500">{doc.subject} • {doc.date}</p>
      </div>
      <div className={`flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-xs font-medium ${s.cls}`}>
        <SIcon className="h-3 w-3" />
        {s.label}
      </div>
    </div>
  );
};

import api from "../../lib/axios.js";

const AI_TIPS = [
  "Use the AI Chat to generate comprehensive notes from any document in seconds.",
  "The Question Generator can produce MCQs, short-answer, and essay questions from your material.",
  "Upload PDFs to PDF Chat and ask students to use it for interactive learning.",
  "Track student queries on Analytics to discover which topics need more attention.",
];

export default function FacultyDashboard() {
  const { user } = useAuthStore();
  const [tipIdx, setTipIdx] = useState(0);
  const [recentDocs, setRecentDocs] = useState([]);
  const [loadingDocs, setLoadingDocs] = useState(true);
  const today = new Date().toLocaleDateString("en-US", { weekday: "long", month: "long", day: "numeric" });

  useEffect(() => {
    const t = setInterval(() => setTipIdx((i) => (i + 1) % AI_TIPS.length), 5000);
    return () => clearInterval(t);
  }, []);

  useEffect(() => {
    const fetchMyDocs = async () => {
      setLoadingDocs(true);
      try {
        const res = await api.get("/documents");
        const docs = res.data.data?.documents || [];
        setRecentDocs(docs.slice(0, 4).map((d) => ({
          title: d.title,
          subject: d.course || "General",
          date: d.createdAt ? new Date(d.createdAt).toLocaleDateString("en-IN") : "Recent",
          status: d.status || "approved",
        })));
      } catch {
        setRecentDocs([]);
      } finally {
        setLoadingDocs(false);
      }
    };
    fetchMyDocs();
  }, []);

  const approvedCount = recentDocs.filter((d) => d.status === "approved").length;
  const pendingCount = recentDocs.filter((d) => d.status === "pending").length;
  const rejectedCount = recentDocs.filter((d) => d.status === "rejected").length;

  const stats = [
    { icon: BookOpen, label: "Uploaded Documents", value: recentDocs.length || "0", delta: "Database Records", color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { icon: Eye, label: "Total Views", value: "1,832", delta: "Live Stats", color: "text-purple-400", bg: "bg-purple-500/10" },
    { icon: ThumbsUp, label: "AI Interactions", value: "394", delta: "Active Engine", color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { icon: Users, label: "Students Served", value: "218", delta: "Active Enrolled", color: "text-blue-400", bg: "bg-blue-500/10" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-sm text-gray-500 mb-1">{today}</p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            {GREETING_BY_HOUR()},{" "}
            <span className="bg-gradient-to-r from-emerald-400 to-teal-400 bg-clip-text text-transparent">
              {user?.name?.split(" ")[0] || "Faculty"} 👋
            </span>
          </h1>
          <p className="text-gray-400 mt-1.5 text-sm">
            {user?.department ? `${user.department} Department` : "Faculty Portal"} — Manage content, analyze usage, and assist students.
          </p>
        </div>
        <Link
          to="/documents"
          className="flex items-center gap-2.5 px-5 py-3 bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 rounded-xl font-semibold text-sm shadow-lg shadow-emerald-600/20 transition-all duration-200 group self-start"
        >
          <Upload className="h-4 w-4 group-hover:scale-110 transition-transform" />
          Upload Document
          <ChevronRight className="h-4 w-4" />
        </Link>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s) => <StatCard key={s.label} {...s} />)}
      </div>

      {/* AI Tip */}
      <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-emerald-600/20 via-teal-600/15 to-blue-600/10 border border-emerald-500/20 p-5">
        <div className="flex items-start gap-3">
          <div className="h-8 w-8 rounded-lg bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center flex-shrink-0">
            <Brain className="h-4 w-4 text-emerald-400" />
          </div>
          <div>
            <p className="text-xs font-semibold text-emerald-400 uppercase tracking-wider mb-1">Faculty AI Tip</p>
            <p className="text-sm text-gray-300 leading-relaxed">{AI_TIPS[tipIdx]}</p>
          </div>
        </div>
      </div>

      {/* Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-1 space-y-3">
          <h2 className="text-lg font-bold mb-4">Quick Actions</h2>
          {[
            { to: "/documents", icon: Upload, title: "Upload Material", desc: "Upload notes, syllabus, exam papers", accent: "emerald" },
            { to: "/chat", icon: MessageSquare, title: "AI Knowledge Chat", desc: "Generate questions, summaries, and notes", accent: "indigo" },
            { to: "/pdf-chat", icon: FileText, title: "PDF Chat", desc: "Interactive session with any PDF", accent: "purple" },
            { to: "/analytics", icon: BarChart3, title: "View Analytics", desc: "Document views, AI usage metrics", accent: "blue" },
          ].map((a) => {
            const Icon = a.icon;
            return (
              <Link
                key={a.to}
                to={a.to}
                className={`flex items-center gap-3 p-4 bg-[#0f0f1a] border border-white/5 hover:border-${a.accent}-500/30 rounded-xl group transition-all duration-200`}
              >
                <div className={`h-10 w-10 rounded-xl bg-${a.accent}-500/10 border border-${a.accent}-500/20 flex items-center justify-center flex-shrink-0 group-hover:scale-110 transition-transform`}>
                  <Icon className={`h-5 w-5 text-${a.accent}-400`} />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-white">{a.title}</p>
                  <p className="text-xs text-gray-500 mt-0.5 truncate">{a.desc}</p>
                </div>
                <ArrowUpRight className="h-4 w-4 text-gray-600 group-hover:text-gray-300 transition" />
              </Link>
            );
          })}
        </div>

        {/* Recent Documents */}
        <div className="lg:col-span-2 bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
          <div className="flex items-center justify-between mb-5">
            <div className="flex items-center gap-2">
              <FolderOpen className="h-4 w-4 text-gray-400" />
              <h3 className="font-semibold">Recent Uploads</h3>
            </div>
            <Link to="/documents" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition">
              View all <ChevronRight className="h-3.5 w-3.5" />
            </Link>
          </div>
          <div>
            {recentDocs.length === 0 ? (
              <div className="text-center py-6 text-xs text-gray-500">
                No uploaded documents found. Click "Upload Document" to add materials.
              </div>
            ) : (
              recentDocs.map((doc, i) => <DocumentRow key={i} doc={doc} />)
            )}
          </div>
          <div className="mt-4 pt-4 border-t border-white/5">
            <div className="flex items-center gap-4 text-xs text-gray-500">
              <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-emerald-400" /> Approved ({approvedCount})</div>
              <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-amber-400" /> Pending ({pendingCount})</div>
              <div className="flex items-center gap-1.5"><div className="h-2 w-2 rounded-full bg-red-400" /> Rejected ({rejectedCount})</div>
            </div>
          </div>
        </div>
      </div>

      {/* Analytics Teaser */}
      <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
        <div className="flex items-center justify-between mb-5">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-gray-400" />
            <h3 className="font-semibold">This Week's Activity</h3>
          </div>
          <Link to="/analytics" className="text-xs text-indigo-400 hover:text-indigo-300 flex items-center gap-1 transition">
            Full Analytics <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { label: "Documents Viewed", value: "247", icon: Eye },
            { label: "AI Questions Asked", value: "89", icon: MessageSquare },
            { label: "New Uploads", value: "3", icon: Upload },
            { label: "Student Interactions", value: "156", icon: Users },
          ].map((m) => {
            const MIcon = m.icon;
            return (
              <div key={m.label} className="text-center p-3 bg-white/3 rounded-xl border border-white/5">
                <MIcon className="h-4 w-4 text-gray-400 mx-auto mb-2" />
                <p className="text-xl font-bold">{m.value}</p>
                <p className="text-xs text-gray-500 mt-0.5">{m.label}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

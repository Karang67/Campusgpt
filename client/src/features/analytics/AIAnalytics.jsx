import React, { useState, useEffect } from "react";
import { BarChart, Bar, LineChart, Line, PieChart, Pie, Cell, XAxis, YAxis, Tooltip, ResponsiveContainer, CartesianGrid } from "recharts";
import { BarChart3, TrendingUp, Brain, FileText, Users, Clock, Loader2 } from "lucide-react";
import { analyticsApi } from "../../services/api.js";
import { useAuthStore } from "../../store/authStore.js";

const CHART_COLORS = ["#6366f1", "#8b5cf6", "#ec4899", "#10b981", "#f59e0b", "#06b6d4"];

function StatCard({ label, value, icon: Icon, color = "indigo", sub }) {
  return (
    <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-4">
        <p className="text-sm text-gray-400">{label}</p>
        <div className={`h-9 w-9 rounded-xl bg-${color}-500/10 border border-${color}-500/20 flex items-center justify-center`}>
          <Icon className={`h-4.5 w-4.5 text-${color}-400`} />
        </div>
      </div>
      <div className="text-3xl font-extrabold">{value ?? "—"}</div>
      {sub && <p className="text-xs text-gray-500 mt-1">{sub}</p>}
    </div>
  );
}

const CustomTooltip = ({ active, payload, label }) => {
  if (!active || !payload?.length) return null;
  return (
    <div className="bg-[#1a1a2e] border border-white/10 rounded-xl px-3 py-2 text-xs">
      <p className="text-gray-400 mb-1">{label}</p>
      {payload.map((p, i) => (
        <p key={i} style={{ color: p.color }} className="font-semibold">{p.name}: {p.value}</p>
      ))}
    </div>
  );
};

// Fallback sample data when backend returns nothing
const SAMPLE_CHAT = [
  { date: "Mon", queries: 12 }, { date: "Tue", queries: 19 }, { date: "Wed", queries: 8 },
  { date: "Thu", queries: 25 }, { date: "Fri", queries: 31 }, { date: "Sat", queries: 14 }, { date: "Sun", queries: 7 },
];
const SAMPLE_DOCS = [
  { category: "Syllabus", count: 24 }, { category: "Exam Papers", count: 18 },
  { category: "Notes", count: 35 }, { category: "Circulars", count: 12 },
];
const SAMPLE_ROLES = [
  { name: "Student", value: 68 }, { name: "Faculty", value: 18 },
  { name: "HOD", value: 6 }, { name: "Admin", value: 8 },
];

export default function AIAnalytics() {
  const { user } = useAuthStore();
  const [stats, setStats] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    loadStats();
  }, []);

  const loadStats = async () => {
    try {
      const res = await analyticsApi.getDashboard();
      setStats(res.data.data);
    } catch {
      // Use sample data if analytics not ready
      setStats(null);
    } finally {
      setIsLoading(false);
    }
  };

  const chatData = stats?.chatActivity || SAMPLE_CHAT;
  const docData = stats?.documentCategories || SAMPLE_DOCS;
  const roleData = stats?.userRoles || SAMPLE_ROLES;
  const topQueries = stats?.topQueries || [
    "Minimum attendance for exams",
    "Syllabus for MCA Sem 3",
    "Exam schedule 2026",
    "Leave application procedure",
    "Fee structure",
  ];

  return (
    <div className="space-y-8 max-w-6xl mx-auto">
      <div>
        <h2 className="text-3xl font-extrabold tracking-tight flex items-center gap-3">
          <BarChart3 className="h-8 w-8 text-pink-400" />
          AI Analytics
        </h2>
        <p className="text-gray-400 mt-1">Usage statistics, document insights, and AI query patterns</p>
      </div>

      {isLoading ? (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 text-pink-400 animate-spin" />
        </div>
      ) : (
        <>
          {/* Stat cards */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard label="Total AI Queries" value={stats?.totalQueries ?? "1,248"} icon={Brain} color="indigo" sub="All time" />
            <StatCard label="Documents Indexed" value={stats?.totalDocuments ?? "87"} icon={FileText} color="purple" sub="RAG-processed" />
            <StatCard label="Active Users" value={stats?.activeUsers ?? "243"} icon={Users} color="pink" sub="Last 30 days" />
            <StatCard label="Avg Response Time" value={stats?.avgResponseTime ?? "1.4s"} icon={Clock} color="emerald" sub="AI response speed" />
          </div>

          {/* Charts row 1 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Chat activity */}
            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
              <h3 className="font-bold text-sm mb-5">AI Query Activity (Last 7 Days)</h3>
              <ResponsiveContainer width="100%" height={200}>
                <BarChart data={chatData} margin={{ top: 0, right: 0, bottom: 0, left: -20 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis dataKey="date" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="queries" fill="#6366f1" radius={[4, 4, 0, 0]} name="Queries" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Document categories */}
            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
              <h3 className="font-bold text-sm mb-5">Document Categories</h3>
              <div className="flex items-center gap-4">
                <ResponsiveContainer width="50%" height={180}>
                  <PieChart>
                    <Pie data={docData} dataKey="count" cx="50%" cy="50%" outerRadius={70} paddingAngle={3}>
                      {docData.map((_, i) => (
                        <Cell key={i} fill={CHART_COLORS[i % CHART_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip content={<CustomTooltip />} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="space-y-2 flex-1">
                  {docData.map((d, i) => (
                    <div key={d.category} className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: CHART_COLORS[i % CHART_COLORS.length] }} />
                        <span className="text-xs text-gray-400">{d.category}</span>
                      </div>
                      <span className="text-xs font-semibold">{d.count}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Charts row 2 */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* User roles */}
            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
              <h3 className="font-bold text-sm mb-5">Users by Role</h3>
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={roleData} layout="vertical" margin={{ top: 0, right: 0, bottom: 0, left: 40 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.04)" />
                  <XAxis type="number" tick={{ fill: "#6b7280", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <YAxis dataKey="name" type="category" tick={{ fill: "#9ca3af", fontSize: 11 }} axisLine={false} tickLine={false} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="value" fill="#8b5cf6" radius={[0, 4, 4, 0]} name="Users" />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Top queries */}
            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5">
              <h3 className="font-bold text-sm mb-5">Top AI Queries</h3>
              <div className="space-y-3">
                {topQueries.map((q, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <span className="text-xs font-bold text-gray-500 w-5 shrink-0">#{i + 1}</span>
                    <div className="flex-1">
                      <p className="text-xs text-gray-300 mb-1">{q}</p>
                      <div className="w-full bg-white/5 rounded-full h-1.5 overflow-hidden">
                        <div
                          className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-purple-500"
                          style={{ width: `${100 - i * 15}%`, transition: "width 1s ease" }}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

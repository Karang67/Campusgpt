import React, { useState } from "react";
import { useAuthStore } from "../../store/authStore.js";
import {
  ToggleLeft, ToggleRight, Key, Palette, HeartPulse, Server,
  Database, Wifi, Shield, Users, RefreshCw, AlertCircle,
  CheckCircle, Activity, Eye, EyeOff, Copy, Plus,
  Trash2, Edit2, Globe, Cpu, MemoryStick, HardDrive,
  ChevronRight, Zap, BarChart3,
} from "lucide-react";
import { adminApi } from "../../services/api.js";

// ─── Tab Components ─────────────────────────────────────────────────────────

const INITIAL_FLAGS = [
  { key: "ai_chat", label: "AI Chat", description: "Enable AI chat for all roles", enabled: true, roles: ["student", "faculty", "hod"] },
  { key: "pdf_chat", label: "PDF Chat", description: "Chat with uploaded PDFs", enabled: true, roles: ["student", "faculty"] },
  { key: "voice_input", label: "Voice Input", description: "Whisper STT voice input in chat", enabled: false, roles: ["student"] },
  { key: "placement_assistant", label: "Placement Assistant", description: "Resume analysis and interview prep", enabled: true, roles: ["student"] },
  { key: "study_planner", label: "AI Study Planner", description: "AI-generated study schedules", enabled: true, roles: ["student"] },
  { key: "attendance_advisor", label: "Attendance Advisor", description: "Attendance prediction and advice", enabled: true, roles: ["student", "faculty"] },
  { key: "document_ocr", label: "Document OCR", description: "OCR processing for scanned documents", enabled: false, roles: ["faculty", "hod", "admin"] },
  { key: "analytics", label: "AI Analytics", description: "Usage analytics and insights dashboard", enabled: true, roles: ["faculty", "hod", "admin"] },
  { key: "notifications", label: "Real-time Notifications", description: "Socket.io live notifications", enabled: true, roles: ["student", "faculty", "hod", "admin"] },
];

function FeatureFlagsTab() {
  const [flags, setFlags] = useState(INITIAL_FLAGS);
  const [saving, setSaving] = useState(null);

  const toggle = (key) => {
    setSaving(key);
    setTimeout(() => {
      setFlags((f) => f.map((fl) => fl.key === key ? { ...fl, enabled: !fl.enabled } : fl));
      setSaving(null);
    }, 600);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Feature Flags</h2>
          <p className="text-sm text-gray-400 mt-1">Control feature availability per role across the entire platform.</p>
        </div>
        <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full">
          {flags.filter((f) => f.enabled).length}/{flags.length} Active
        </span>
      </div>

      <div className="space-y-3">
        {flags.map((flag) => (
          <div key={flag.key} className="flex items-center justify-between p-4 bg-[#0f0f1a] border border-white/5 rounded-xl hover:border-white/10 transition group">
            <div className="flex items-start gap-4">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${flag.enabled ? "bg-indigo-500/10 border border-indigo-500/20" : "bg-white/5 border border-white/10"}`}>
                {flag.enabled
                  ? <Zap className="h-4 w-4 text-indigo-400" />
                  : <AlertCircle className="h-4 w-4 text-gray-600" />}
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <p className="text-sm font-semibold text-white">{flag.label}</p>
                  <code className="text-[10px] bg-white/5 border border-white/8 px-1.5 py-0.5 rounded text-gray-500">{flag.key}</code>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{flag.description}</p>
                <div className="flex gap-1.5 mt-2 flex-wrap">
                  {flag.roles.map((r) => (
                    <span key={r} className="text-[10px] bg-white/5 border border-white/8 text-gray-400 px-2 py-0.5 rounded-full capitalize">{r}</span>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={() => toggle(flag.key)}
              disabled={saving === flag.key}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 min-w-[110px] justify-center ${
                flag.enabled
                  ? "bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-600/30"
                  : "bg-white/5 border border-white/10 text-gray-500 hover:bg-white/10 hover:text-gray-300"
              }`}
            >
              {saving === flag.key ? (
                <RefreshCw className="h-3.5 w-3.5 animate-spin" />
              ) : flag.enabled ? (
                <><ToggleRight className="h-4 w-4" /> Enabled</>
              ) : (
                <><ToggleLeft className="h-4 w-4" /> Disabled</>
              )}
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

// ─── API Manager Tab ─────────────────────────────────────────────────────────

const API_KEYS = [
  { service: "OpenAI GPT-4o", key: "sk-proj-****************************xKAB", status: "active", lastUsed: "2 min ago", color: "emerald" },
  { service: "OpenAI Embeddings", key: "sk-proj-****************************mNPQ", status: "active", lastUsed: "5 min ago", color: "emerald" },
  { service: "Cloudinary", key: "cld-****-****-****-eVFX", status: "active", lastUsed: "1 hour ago", color: "blue" },
  { service: "Nodemailer SMTP", key: "smtp://****@gmail.com:****@smtp.gmail.com", status: "active", lastUsed: "30 min ago", color: "purple" },
  { service: "HuggingFace", key: "hf_****************************aNJK", status: "inactive", lastUsed: "3 days ago", color: "orange" },
];

function ApiManagerTab() {
  const [revealed, setRevealed] = useState({});

  const toggleReveal = (i) => setRevealed((r) => ({ ...r, [i]: !r[i] }));

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">API Key Manager</h2>
          <p className="text-sm text-gray-400 mt-1">Manage credentials for all external services. Keys are stored encrypted in the database.</p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2.5 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 hover:bg-indigo-600/30 rounded-xl text-sm font-medium transition">
          <Plus className="h-4 w-4" />
          Add Key
        </button>
      </div>

      <div className="grid gap-4">
        {API_KEYS.map((k, i) => (
          <div key={i} className="p-4 bg-[#0f0f1a] border border-white/5 rounded-xl hover:border-white/10 transition">
            <div className="flex items-start justify-between gap-4">
              <div className="flex-1">
                <div className="flex items-center gap-3 mb-2">
                  <p className="font-semibold text-white">{k.service}</p>
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                    k.status === "active"
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                      : "bg-red-500/10 border-red-500/20 text-red-400"
                  }`}>
                    {k.status.toUpperCase()}
                  </span>
                </div>
                <div className="flex items-center gap-2 bg-[#07070f] border border-white/8 rounded-lg px-3 py-2">
                  <code className="text-xs text-gray-400 flex-1 font-mono">
                    {revealed[i] ? k.key : k.key.replace(/[^*]/g, (c, idx) => idx < 8 ? c : "•")}
                  </code>
                  <button onClick={() => toggleReveal(i)} className="text-gray-500 hover:text-gray-300 transition">
                    {revealed[i] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                  </button>
                  <button className="text-gray-500 hover:text-indigo-400 transition">
                    <Copy className="h-3.5 w-3.5" />
                  </button>
                </div>
                <p className="text-xs text-gray-500 mt-2">Last used: {k.lastUsed}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <button className="p-2 bg-white/5 hover:bg-indigo-500/10 border border-white/8 hover:border-indigo-500/20 text-gray-400 hover:text-indigo-400 rounded-lg transition">
                  <Edit2 className="h-3.5 w-3.5" />
                </button>
                <button className="p-2 bg-white/5 hover:bg-red-500/10 border border-white/8 hover:border-red-500/20 text-gray-400 hover:text-red-400 rounded-lg transition">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-4 bg-amber-500/5 border border-amber-500/15 rounded-xl">
        <div className="flex items-start gap-3">
          <Shield className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-400/80">
            All API keys are encrypted at rest using AES-256. Only hashed tokens are stored in the database. Never share these credentials.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── System Health Tab ────────────────────────────────────────────────────────

const HealthGauge = ({ label, value, max, unit, color }) => {
  const pct = Math.round((value / max) * 100);
  return (
    <div className="p-4 bg-[#0f0f1a] border border-white/5 rounded-xl">
      <div className="flex items-center justify-between mb-3">
        <p className="text-sm font-medium text-gray-300">{label}</p>
        <span className={`text-lg font-bold ${color}`}>{value}{unit}</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-1000 ${
            pct > 80 ? "bg-red-500" : pct > 60 ? "bg-amber-500" : "bg-emerald-500"
          }`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-600 mt-1.5">
        <span>0{unit}</span>
        <span>{pct}%</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
};

const ServiceStatus = ({ name, status, latency, icon: Icon, desc }) => (
  <div className="flex items-center justify-between p-3 bg-[#0f0f1a] border border-white/5 rounded-xl">
    <div className="flex items-center gap-3">
      <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${status === "online" ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-red-500/10 border border-red-500/20"}`}>
        <Icon className={`h-4 w-4 ${status === "online" ? "text-emerald-400" : "text-red-400"}`} />
      </div>
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </div>
    <div className="text-right">
      <div className="flex items-center gap-2">
        <div className={`h-2 w-2 rounded-full ${status === "online" ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
        <span className={`text-xs font-semibold ${status === "online" ? "text-emerald-400" : "text-red-400"}`}>
          {status === "online" ? "Online" : "Offline"}
        </span>
      </div>
      {latency && <p className="text-xs text-gray-500 mt-0.5">{latency}ms</p>}
    </div>
  </div>
);

function SystemHealthTab() {
  const [loading, setLoading] = useState(false);

  const services = [
    { name: "MongoDB Atlas", status: "online", latency: 12, icon: Database, desc: "Primary database" },
    { name: "Redis Cache", status: "online", latency: 3, icon: Wifi, desc: "Session & cache layer" },
    { name: "ChromaDB", status: "online", latency: 28, icon: Server, desc: "Vector store" },
    { name: "OpenAI API", status: "online", latency: 480, icon: Zap, desc: "LLM & embeddings" },
    { name: "Cloudinary CDN", status: "online", latency: 45, icon: Globe, desc: "File storage & delivery" },
    { name: "Socket.io", status: "online", latency: 8, icon: Activity, desc: "Real-time connections" },
  ];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">System Health</h2>
          <p className="text-sm text-gray-400 mt-1">Real-time monitoring of all services and infrastructure components.</p>
        </div>
        <button
          onClick={() => { setLoading(true); setTimeout(() => setLoading(false), 1200); }}
          className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/8 text-gray-400 hover:text-white rounded-xl text-sm font-medium transition"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {/* Resource Usage */}
      <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Resource Usage</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          <HealthGauge label="CPU Usage" value={38} max={100} unit="%" color="text-blue-400" />
          <HealthGauge label="Memory" value={2.1} max={4} unit="GB" color="text-purple-400" />
          <HealthGauge label="Storage" value={12} max={50} unit="GB" color="text-emerald-400" />
          <HealthGauge label="API Requests/min" value={42} max={100} unit="" color="text-orange-400" />
        </div>
      </div>

      {/* Services */}
      <div>
        <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Service Status</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
          {services.map((s) => <ServiceStatus key={s.name} {...s} />)}
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        {[
          { label: "Uptime", value: "99.98%", sub: "Last 30 days", icon: CheckCircle, color: "text-emerald-400" },
          { label: "Avg Response", value: "124ms", sub: "API response time", icon: Activity, color: "text-blue-400" },
          { label: "Active Users", value: "47", sub: "Currently online", icon: Users, color: "text-purple-400" },
        ].map((m) => {
          const MIcon = m.icon;
          return (
            <div key={m.label} className="p-4 bg-[#0f0f1a] border border-white/5 rounded-xl text-center">
              <MIcon className={`h-5 w-5 ${m.color} mx-auto mb-2`} />
              <p className={`text-2xl font-extrabold ${m.color}`}>{m.value}</p>
              <p className="text-sm font-medium text-gray-300 mt-0.5">{m.label}</p>
              <p className="text-xs text-gray-500 mt-1">{m.sub}</p>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ─── Theme Builder Tab ────────────────────────────────────────────────────────

const PRESET_THEMES = [
  { name: "Midnight Indigo", primary: "#6366f1", bg: "#07070f", card: "#0f0f1a", gradient: "from-indigo-500 to-purple-500" },
  { name: "Ocean Teal", primary: "#14b8a6", bg: "#061212", card: "#0c1818", gradient: "from-teal-500 to-cyan-500" },
  { name: "Rose Gold", primary: "#f43f5e", bg: "#110708", card: "#170b0d", gradient: "from-rose-500 to-pink-500" },
  { name: "Forest Green", primary: "#22c55e", bg: "#040d08", card: "#0a1610", gradient: "from-emerald-500 to-green-500" },
  { name: "Solar Orange", primary: "#f97316", bg: "#0f0804", card: "#180e06", gradient: "from-orange-500 to-amber-500" },
  { name: "Royal Purple", primary: "#a855f7", bg: "#0a0411", card: "#100718", gradient: "from-purple-500 to-violet-500" },
];

function ThemeBuilderTab() {
  const [activeTheme, setActiveTheme] = useState(0);

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-xl font-bold">Theme Builder</h2>
        <p className="text-sm text-gray-400 mt-1">Customize the platform's color scheme, typography, and branding.</p>
      </div>

      {/* Preset Themes */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Preset Themes</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PRESET_THEMES.map((t, i) => (
            <button
              key={i}
              onClick={() => setActiveTheme(i)}
              className={`group flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200 ${
                activeTheme === i
                  ? "border-indigo-500/50 bg-indigo-500/10"
                  : "border-white/5 bg-[#0f0f1a] hover:border-white/15"
              }`}
            >
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${t.gradient} shadow-lg`} />
              <span className="text-[10px] text-gray-400 text-center leading-tight">{t.name}</span>
              {activeTheme === i && <CheckCircle className="h-3 w-3 text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Preview */}
      <div className="p-5 bg-[#0f0f1a] border border-white/5 rounded-2xl">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Preview — {PRESET_THEMES[activeTheme].name}</p>
        <div
          className="rounded-xl overflow-hidden border border-white/10"
          style={{ background: PRESET_THEMES[activeTheme].bg }}
        >
          <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
            <div className={`h-4 w-4 rounded-full bg-gradient-to-br ${PRESET_THEMES[activeTheme].gradient}`} />
            <span className="text-xs font-bold text-white">CampusGPT</span>
            <span className="ml-auto text-[10px] bg-white/10 px-2 py-0.5 rounded-full text-gray-400">Student</span>
          </div>
          <div className="p-4 grid grid-cols-3 gap-2">
            {["AI Chat", "Documents", "Analytics"].map((n) => (
              <div key={n} className="p-2 rounded-lg text-center" style={{ background: PRESET_THEMES[activeTheme].card }}>
                <div className={`h-4 w-4 rounded mx-auto mb-1 bg-gradient-to-br ${PRESET_THEMES[activeTheme].gradient}`} />
                <span className="text-[10px] text-gray-400">{n}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Custom Colors */}
      <div className="p-5 bg-[#0f0f1a] border border-white/5 rounded-xl">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Custom Colors</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {["Primary Accent", "Background", "Card Background"].map((label, i) => (
            <div key={label}>
              <p className="text-xs text-gray-400 mb-2">{label}</p>
              <div className="flex items-center gap-2 bg-[#07070f] border border-white/10 rounded-lg px-3 py-2">
                <div
                  className="h-5 w-5 rounded border border-white/20"
                  style={{ background: [PRESET_THEMES[activeTheme].primary, PRESET_THEMES[activeTheme].bg, PRESET_THEMES[activeTheme].card][i] }}
                />
                <code className="text-xs text-gray-400">
                  {[PRESET_THEMES[activeTheme].primary, PRESET_THEMES[activeTheme].bg, PRESET_THEMES[activeTheme].card][i]}
                </code>
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex gap-3">
        <button className="px-6 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-sm font-semibold shadow-lg transition">
          Apply Theme
        </button>
        <button className="px-6 py-2.5 bg-white/5 border border-white/10 hover:bg-white/8 rounded-xl text-sm font-medium text-gray-400 transition">
          Reset to Default
        </button>
      </div>
    </div>
  );
}

import UserManagement from "../admin/UserManagement.jsx";
import api from "../../lib/axios.js";

// ─── Main SuperAdmin Dashboard ────────────────────────────────────────────────

const TABS = [
  { id: "users", label: "User Management", icon: Users },
  { id: "flags", label: "Feature Flags", icon: ToggleLeft },
  { id: "api", label: "API Manager", icon: Key },
  { id: "health", label: "System Health", icon: HeartPulse },
  { id: "themes", label: "Theme Builder", icon: Palette },
];

export default function SuperAdminDashboard() {
  const { user } = useAuthStore();
  const [activeTab, setActiveTab] = useState("users");
  const [liveStats, setLiveStats] = useState({ totalUsers: 0, activeUsers: 0, pendingDocs: 0, totalDocs: 0 });

  useEffect(() => {
    const loadStats = async () => {
      try {
        const res = await api.get("/admin/dashboard-stats");
        if (res.data?.data) {
          setLiveStats(res.data.data);
        }
      } catch (err) {
        // Fallback to default state silently
      }
    };
    loadStats();
  }, []);

  const OVERVIEW_STATS = [
    { icon: Users, label: "Total Platform Users", value: liveStats.totalUsers || "—", delta: "Active Directory", color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { icon: BarChart3, label: "Active User Accounts", value: liveStats.activeUsers || "—", delta: "Verified Access", color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { icon: Server, label: "Pending Document Reviews", value: liveStats.pendingDocs || "0", delta: "Requires Approval", color: "text-amber-400", bg: "bg-amber-500/10" },
    { icon: Shield, label: "Knowledge Index Documents", value: liveStats.totalDocs || "0", delta: "Indexed in RAG", color: "text-purple-400", bg: "bg-purple-500/10" },
  ];

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <p className="text-xs font-semibold text-pink-400 uppercase tracking-wider mb-1 flex items-center gap-1.5">
            <Shield className="h-3 w-3" /> Super Administrator
          </p>
          <h1 className="text-3xl font-extrabold tracking-tight">
            System{" "}
            <span className="bg-gradient-to-r from-pink-400 to-rose-400 bg-clip-text text-transparent">
              Control Center
            </span>
          </h1>
          <p className="text-gray-400 mt-1.5 text-sm">
            Full platform control — manage features, keys, themes, and monitor system health.
          </p>
        </div>
        <div className="flex items-center gap-2 self-start">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 rounded-xl text-xs text-emerald-400 font-medium">
            <div className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
            All Systems Operational
          </div>
        </div>
      </div>

      {/* Overview Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {OVERVIEW_STATS.map((s) => {
          const SIcon = s.icon;
          return (
            <div key={s.label} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all group">
              <div className="flex items-center justify-between mb-3">
                <div className={`h-9 w-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <SIcon className={`h-4.5 w-4.5 ${s.color}`} />
                </div>
              </div>
              <p className="text-2xl font-extrabold">{s.value}</p>
              <p className="text-sm text-gray-400 mt-0.5">{s.label}</p>
              <p className="text-xs text-gray-600 mt-1">{s.delta}</p>
            </div>
          );
        })}
      </div>

      {/* Tab Navigation */}
      <div className="flex gap-1 p-1 bg-[#0f0f1a] border border-white/5 rounded-xl w-fit">
        {TABS.map((tab) => {
          const TIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === tab.id
                  ? "bg-indigo-600/20 border border-indigo-500/30 text-indigo-300"
                  : "text-gray-400 hover:text-white hover:bg-white/5"
              }`}
            >
              <TIcon className="h-4 w-4" />
              <span className="hidden sm:inline">{tab.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tab Content */}
      <div>
        {activeTab === "users" && <UserManagement />}
        {activeTab === "flags" && <FeatureFlagsTab />}
        {activeTab === "api" && <ApiManagerTab />}
        {activeTab === "health" && <SystemHealthTab />}
        {activeTab === "themes" && <ThemeBuilderTab />}
      </div>
    </div>
  );
}

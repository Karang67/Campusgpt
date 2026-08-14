import React, { useState, useEffect, useCallback } from "react";
import { useAuthStore } from "../../store/authStore.js";
import {
  ToggleLeft, ToggleRight, Key, Palette, HeartPulse, Server,
  Database, Wifi, Shield, Users, RefreshCw, AlertCircle,
  CheckCircle, Activity, Eye, EyeOff, Copy,
  Trash2, Globe, Cpu, HardDrive,
  Zap, BarChart3, CloudCog, Mail, Bot,
} from "lucide-react";
import api from "../../lib/axios.js";
import { adminApi } from "../../services/api.js";
import UserManagement from "../admin/UserManagement.jsx";
import { useFeatureStore } from "../../store/featureStore.js";
import toast from "react-hot-toast";

// ─── Feature Flags Tab ─────────────────────────────────────────────────────────

function FeatureFlagsTab() {
  const [flags, setFlags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const { updateFlag, fetchFlags: refreshGlobalFlags } = useFeatureStore();

  const fetchFlags = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/superadmin/features");
      const list = res.data.data?.flags || [];
      setFlags(
        list.map((f) => ({
          id: f._id,
          key: f.key || f.name?.toLowerCase().replace(/\s+/g, "_"),
          label: f.name || f.key,
          description: f.description || "System feature flag",
          enabled: f.isEnabled ?? true,
          roles: f.enabledForRoles?.length > 0
            ? f.enabledForRoles
            : ["student", "faculty", "hod", "admin"],
          category: f.category || "other",
        }))
      );
    } catch {
      toast.error("Failed to load feature flags");
      setFlags([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchFlags(); }, [fetchFlags]);

  const toggle = async (key, id) => {
    setSaving(key);
    const targetFlag = flags.find((f) => f.key === key);
    const newStatus = !targetFlag?.enabled;
    // Optimistic update
    setFlags((f) => f.map((fl) => fl.key === key ? { ...fl, enabled: newStatus } : fl));
    updateFlag(key, newStatus);
    try {
      if (id) await api.patch(`/superadmin/features/${id}/toggle`);
      refreshGlobalFlags();
      toast.success(`${targetFlag?.label} ${newStatus ? "enabled" : "disabled"}`);
    } catch {
      // Revert on error
      setFlags((f) => f.map((fl) => fl.key === key ? { ...fl, enabled: !newStatus } : fl));
      updateFlag(key, !newStatus);
      toast.error("Failed to update feature flag");
    } finally {
      setSaving(null);
    }
  };

  const CATEGORY_COLORS = {
    ai: "text-purple-400 bg-purple-500/10 border-purple-500/20",
    documents: "text-blue-400 bg-blue-500/10 border-blue-500/20",
    analytics: "text-orange-400 bg-orange-500/10 border-orange-500/20",
    admin: "text-red-400 bg-red-500/10 border-red-500/20",
    ui: "text-teal-400 bg-teal-500/10 border-teal-500/20",
    other: "text-gray-400 bg-gray-500/10 border-gray-500/20",
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">Feature Flags</h2>
          <p className="text-sm text-gray-400 mt-1">Control feature availability across the entire platform.</p>
        </div>
        <div className="flex items-center gap-3">
          <span className="px-3 py-1.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-semibold rounded-full">
            {flags.filter((f) => f.enabled).length}/{flags.length} Active
          </span>
          <button
            onClick={fetchFlags}
            className="p-2 bg-white/5 border border-white/10 hover:bg-white/8 text-gray-400 hover:text-white rounded-lg transition"
          >
            <RefreshCw className="h-4 w-4" />
          </button>
        </div>
      </div>

      <div className="space-y-2">
        {flags.map((flag) => (
          <div
            key={flag.key}
            className="flex items-center justify-between p-4 bg-[#0f0f1a] border border-white/5 rounded-xl hover:border-white/10 transition"
          >
            <div className="flex items-start gap-4 flex-1 min-w-0">
              <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 mt-0.5 ${flag.enabled ? "bg-indigo-500/10 border border-indigo-500/20" : "bg-white/5 border border-white/10"}`}>
                {flag.enabled ? <Zap className="h-4 w-4 text-indigo-400" /> : <AlertCircle className="h-4 w-4 text-gray-600" />}
              </div>
              <div className="min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <p className="text-sm font-semibold text-white">{flag.label}</p>
                  <code className="text-[10px] bg-white/5 border border-white/8 px-1.5 py-0.5 rounded text-gray-500">{flag.key}</code>
                  <span className={`text-[10px] font-medium px-2 py-0.5 rounded-full border ${CATEGORY_COLORS[flag.category] || CATEGORY_COLORS.other}`}>
                    {flag.category}
                  </span>
                </div>
                <p className="text-xs text-gray-400 mt-0.5">{flag.description}</p>
                <div className="flex gap-1.5 mt-1.5 flex-wrap">
                  {flag.roles.map((r) => (
                    <span key={r} className="text-[10px] bg-white/5 border border-white/8 text-gray-400 px-2 py-0.5 rounded-full capitalize">{r}</span>
                  ))}
                </div>
              </div>
            </div>
            <button
              onClick={() => toggle(flag.key, flag.id)}
              disabled={saving === flag.key}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 min-w-[110px] justify-center ml-4 flex-shrink-0 ${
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

// ─── API Manager Tab ───────────────────────────────────────────────────────────

function ApiManagerTab() {
  const [apiKeys, setApiKeys] = useState([]);
  const [revealed, setRevealed] = useState({});
  const [loading, setLoading] = useState(true);

  const fetchKeys = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/superadmin/api-keys");
      setApiKeys(res.data.data?.keys || []);
    } catch {
      toast.error("Failed to load API keys");
      setApiKeys([]);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchKeys(); }, [fetchKeys]);

  const toggleReveal = (i) => setRevealed((r) => ({ ...r, [i]: !r[i] }));

  const copyKey = (key) => {
    try {
      if (navigator.clipboard && window.isSecureContext) {
        navigator.clipboard.writeText(key)
          .then(() => toast.success("Copied to clipboard!"))
          .catch(() => {
            const el = document.createElement("textarea");
            el.value = key;
            document.body.appendChild(el);
            el.select();
            document.execCommand("copy");
            document.body.removeChild(el);
            toast.success("Copied!");
          });
      } else {
        const el = document.createElement("textarea");
        el.value = key;
        document.body.appendChild(el);
        el.select();
        document.execCommand("copy");
        document.body.removeChild(el);
        toast.success("Copied!");
      }
    } catch {
      toast.error("Could not copy — try manually.");
    }
  };

  const SERVICE_ICONS = {
    "Gemini AI": Bot,
    "Cloudinary CDN": CloudCog,
    "MongoDB Atlas": Database,
    "Nodemailer SMTP": Mail,
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">API Key Manager</h2>
          <p className="text-sm text-gray-400 mt-1">View all configured external service credentials.</p>
        </div>
        <button onClick={fetchKeys} className="p-2 bg-white/5 border border-white/10 hover:bg-white/8 text-gray-400 hover:text-white rounded-lg transition">
          <RefreshCw className="h-4 w-4" />
        </button>
      </div>

      <div className="grid gap-4">
        {apiKeys.length === 0 ? (
          <div className="p-8 text-center text-gray-500 bg-[#0f0f1a] border border-white/5 rounded-xl text-sm">
            No API keys configured in server environment.
          </div>
        ) : (
          apiKeys.map((k, i) => {
            const Icon = SERVICE_ICONS[k.service] || Key;
            return (
              <div key={i} className="p-4 bg-[#0f0f1a] border border-white/5 rounded-xl hover:border-white/10 transition">
                <div className="flex items-start justify-between gap-4">
                  <div className="flex items-start gap-3 flex-1">
                    <div className={`h-9 w-9 rounded-xl flex items-center justify-center flex-shrink-0 ${k.status === "active" ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-red-500/10 border border-red-500/20"}`}>
                      <Icon className={`h-4 w-4 ${k.status === "active" ? "text-emerald-400" : "text-red-400"}`} />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <p className="font-semibold text-white text-sm">{k.service || k.name}</p>
                        <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                          k.status === "active"
                            ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400"
                            : "bg-red-500/10 border-red-500/20 text-red-400"
                        }`}>
                          {(k.status || "active").toUpperCase()}
                        </span>
                        <code className="text-[10px] bg-white/5 border border-white/8 px-1.5 py-0.5 rounded text-gray-500">{k.envVar}</code>
                      </div>
                      <div className="flex items-center gap-2 bg-[#07070f] border border-white/8 rounded-lg px-3 py-2">
                        <code className="text-xs text-gray-400 flex-1 font-mono truncate">
                          {revealed[i] ? k.key : k.key?.replace(/./g, "•")}
                        </code>
                        <button onClick={() => toggleReveal(i)} className="text-gray-500 hover:text-gray-300 transition flex-shrink-0">
                          {revealed[i] ? <EyeOff className="h-3.5 w-3.5" /> : <Eye className="h-3.5 w-3.5" />}
                        </button>
                        {revealed[i] && (
                          <button onClick={() => copyKey(k.key)} className="text-gray-500 hover:text-indigo-400 transition flex-shrink-0">
                            <Copy className="h-3.5 w-3.5" />
                          </button>
                        )}
                      </div>
                      <p className="text-xs text-gray-500 mt-1.5">Usage: {k.lastUsed || "—"}</p>
                    </div>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>

      <div className="p-4 bg-amber-500/5 border border-amber-500/15 rounded-xl">
        <div className="flex items-start gap-3">
          <Shield className="h-4 w-4 text-amber-400 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-400/80">
            API keys are read from the server <code className="bg-white/5 px-1 rounded">.env</code> file and shown masked for security. To update a key, edit the <code className="bg-white/5 px-1 rounded">.env</code> file and restart the server.
          </p>
        </div>
      </div>
    </div>
  );
}

// ─── System Health Tab ─────────────────────────────────────────────────────────

const HealthBar = ({ label, value, max, unit, color }) => {
  const pct = Math.min(100, Math.round((value / max) * 100));
  return (
    <div className="p-4 bg-[#0f0f1a] border border-white/5 rounded-xl">
      <div className="flex items-center justify-between mb-2">
        <p className="text-sm font-medium text-gray-300">{label}</p>
        <span className={`text-base font-bold ${color}`}>{value}{unit}</span>
      </div>
      <div className="h-2 bg-white/5 rounded-full overflow-hidden">
        <div
          className={`h-full rounded-full transition-all duration-700 ${pct > 80 ? "bg-red-500" : pct > 60 ? "bg-amber-500" : "bg-emerald-500"}`}
          style={{ width: `${pct}%` }}
        />
      </div>
      <div className="flex justify-between text-xs text-gray-600 mt-1">
        <span>0{unit}</span>
        <span>{pct}%</span>
        <span>{max}{unit}</span>
      </div>
    </div>
  );
};

const ServiceRow = ({ name, status, latency, icon: Icon, desc }) => (
  <div className="flex items-center justify-between p-3 bg-[#0f0f1a] border border-white/5 rounded-xl">
    <div className="flex items-center gap-3">
      <div className={`h-8 w-8 rounded-lg flex items-center justify-center ${status === "online" || status === "configured" ? "bg-emerald-500/10 border border-emerald-500/20" : "bg-red-500/10 border border-red-500/20"}`}>
        <Icon className={`h-4 w-4 ${status === "online" || status === "configured" ? "text-emerald-400" : "text-red-400"}`} />
      </div>
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-xs text-gray-500">{desc}</p>
      </div>
    </div>
    <div className="text-right">
      <div className="flex items-center gap-2">
        <div className={`h-2 w-2 rounded-full ${status === "online" || status === "configured" ? "bg-emerald-400 animate-pulse" : "bg-red-400"}`} />
        <span className={`text-xs font-semibold capitalize ${status === "online" || status === "configured" ? "text-emerald-400" : "text-red-400"}`}>
          {status}
        </span>
      </div>
      {latency && <p className="text-xs text-gray-500 mt-0.5">{latency}ms</p>}
    </div>
  </div>
);

function SystemHealthTab() {
  const [health, setHealth] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api.get("/superadmin/health");
      setHealth(res.data.data);
    } catch {
      toast.error("Failed to fetch system health");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchHealth(); }, [fetchHealth]);

  const memUsed = health?.memory?.used || 0;
  const memTotal = health?.memory?.total || 256;
  const rss = health?.memory?.rss || 0;

  const services = health ? [
    { name: "MongoDB", status: health.services?.mongodb || "offline", latency: null, icon: Database, desc: "Primary database" },
    { name: "Gemini AI", status: health.services?.geminiApi || "missing", latency: null, icon: Bot, desc: "LLM & AI responses" },
    { name: "Cloudinary CDN", status: health.services?.cloudinary || "missing", latency: null, icon: CloudCog, desc: "File storage" },
    { name: "Email SMTP", status: health.services?.email || "missing", latency: null, icon: Mail, desc: "Notification emails" },
  ] : [];

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-xl font-bold">System Health</h2>
          <p className="text-sm text-gray-400 mt-1">Live monitoring of server and service status.</p>
        </div>
        <button
          onClick={fetchHealth}
          className="flex items-center gap-2 px-4 py-2.5 bg-white/5 border border-white/10 hover:bg-white/8 text-gray-400 hover:text-white rounded-xl text-sm font-medium transition"
        >
          <RefreshCw className={`h-4 w-4 ${loading ? "animate-spin" : ""}`} />
          Refresh
        </button>
      </div>

      {loading ? (
        <div className="flex items-center justify-center py-16">
          <RefreshCw className="h-6 w-6 text-indigo-400 animate-spin" />
        </div>
      ) : (
        <>
          {/* Live Server Info */}
          <div className="grid grid-cols-3 gap-4">
            {[
              { label: "Uptime", value: health?.uptimeFormatted || "—", sub: "Server running time", icon: CheckCircle, color: "text-emerald-400" },
              { label: "Heap Memory", value: `${memUsed}MB`, sub: `of ${memTotal}MB heap`, icon: Cpu, color: "text-blue-400" },
              { label: "RSS Memory", value: `${rss}MB`, sub: "Process total RAM", icon: HardDrive, color: "text-purple-400" },
            ].map((m) => {
              const MIcon = m.icon;
              return (
                <div key={m.label} className="p-4 bg-[#0f0f1a] border border-white/5 rounded-xl text-center">
                  <MIcon className={`h-5 w-5 ${m.color} mx-auto mb-2`} />
                  <p className={`text-xl font-extrabold ${m.color}`}>{m.value}</p>
                  <p className="text-sm font-medium text-gray-300 mt-0.5">{m.label}</p>
                  <p className="text-xs text-gray-500 mt-1">{m.sub}</p>
                </div>
              );
            })}
          </div>

          {/* Memory gauges */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Memory Usage</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <HealthBar label="Heap Used" value={memUsed} max={memTotal || 256} unit="MB" color="text-blue-400" />
              <HealthBar label="RSS Memory" value={rss} max={512} unit="MB" color="text-purple-400" />
            </div>
          </div>

          {/* Services */}
          <div>
            <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3">Service Status</h3>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {services.map((s) => <ServiceRow key={s.name} {...s} />)}
            </div>
          </div>

          {/* Node Info */}
          <div className="p-4 bg-[#0f0f1a] border border-white/5 rounded-xl">
            <div className="flex items-center gap-6 text-xs text-gray-400 flex-wrap">
              <span>Node: <span className="text-white font-mono">{health?.nodeVersion}</span></span>
              <span>Platform: <span className="text-white font-mono">{health?.platform}</span></span>
              <span>Status: <span className="text-emerald-400 font-semibold">{health?.status?.toUpperCase()}</span></span>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

// ─── Theme Builder Tab ─────────────────────────────────────────────────────────

const PRESET_THEMES = [
  { name: "Midnight Indigo", primary: "#6366f1", bg: "#07070f", card: "#0f0f1a", gradient: "from-indigo-500 to-purple-500", accent: "indigo" },
  { name: "Ocean Teal", primary: "#14b8a6", bg: "#061212", card: "#0c1818", gradient: "from-teal-500 to-cyan-500", accent: "teal" },
  { name: "Rose Gold", primary: "#f43f5e", bg: "#110708", card: "#170b0d", gradient: "from-rose-500 to-pink-500", accent: "rose" },
  { name: "Forest Green", primary: "#22c55e", bg: "#040d08", card: "#0a1610", gradient: "from-emerald-500 to-green-500", accent: "emerald" },
  { name: "Solar Orange", primary: "#f97316", bg: "#0f0804", card: "#180e06", gradient: "from-orange-500 to-amber-500", accent: "orange" },
  { name: "Royal Purple", primary: "#a855f7", bg: "#0a0411", card: "#100718", gradient: "from-purple-500 to-violet-500", accent: "purple" },
];

function ThemeBuilderTab() {
  const getSavedIndex = () => {
    try {
      const idx = parseInt(localStorage.getItem("campusgpt-theme-index"), 10);
      return Number.isFinite(idx) && idx >= 0 && idx < PRESET_THEMES.length ? idx : 0;
    } catch {
      return 0;
    }
  };

  const [activeTheme, setActiveTheme] = useState(getSavedIndex);
  const [saved, setSaved] = useState(false);

  const theme = PRESET_THEMES[activeTheme];

  const THEME_KEYS = ["indigo", "teal", "rose", "green", "orange", "purple"];

  const handleApply = () => {
    try {
      const key = THEME_KEYS[activeTheme] || "indigo";
      // Apply instantly — no page reload needed
      if (key === "indigo") {
        document.documentElement.removeAttribute("data-theme");
      } else {
        document.documentElement.setAttribute("data-theme", key);
      }
      localStorage.setItem("campusgpt-theme-index", String(activeTheme));
      setSaved(true);
      toast.success(`"${theme.name}" theme applied instantly!`);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      toast.error("Could not apply theme.");
    }
  };

  const handleReset = () => {
    try {
      document.documentElement.removeAttribute("data-theme");
      localStorage.removeItem("campusgpt-theme-index");
      setActiveTheme(0);
      setSaved(false);
      toast.success("Theme reset to Midnight Indigo.");
    } catch {
      toast.error("Could not reset theme.");
    }
  };

  const copyText = (text) => {
    try {
      const el = document.createElement("textarea");
      el.value = text;
      el.style.position = "fixed";
      el.style.opacity = "0";
      document.body.appendChild(el);
      el.focus();
      el.select();
      document.execCommand("copy");
      document.body.removeChild(el);
      toast.success("Copied!");
    } catch {
      toast.error("Copy failed — try manually.");
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h2 className="text-xl font-bold">Theme Builder</h2>
        <p className="text-sm text-gray-400 mt-1">
          Select a color theme for the platform. Click <strong>Apply Theme</strong> to save your choice.
        </p>
      </div>

      {/* Preset grid */}
      <div>
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-3">Preset Themes</p>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {PRESET_THEMES.map((t, i) => (
            <button
              key={i}
              type="button"
              onClick={() => { setActiveTheme(i); setSaved(false); }}
              className={`flex flex-col items-center gap-2 p-3 rounded-xl border transition-all duration-200 ${
                activeTheme === i
                  ? "border-indigo-500/50 bg-indigo-500/10 ring-1 ring-indigo-500/30"
                  : "border-white/5 bg-[#0f0f1a] hover:border-white/20"
              }`}
            >
              <div className={`h-10 w-10 rounded-full bg-gradient-to-br ${t.gradient} shadow-lg`} />
              <span className="text-[10px] text-gray-400 text-center leading-tight">{t.name}</span>
              {activeTheme === i && <CheckCircle className="h-3 w-3 text-indigo-400" />}
            </button>
          ))}
        </div>
      </div>

      {/* Live Preview */}
      <div className="p-5 bg-[#0f0f1a] border border-white/5 rounded-2xl">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">
          Live Preview — {theme.name}
        </p>
        <div className="rounded-xl overflow-hidden border border-white/10" style={{ backgroundColor: theme.bg }}>
          <div className="flex items-center gap-2 px-4 py-3" style={{ borderBottom: "1px solid rgba(255,255,255,0.06)" }}>
            <div className={`h-5 w-5 rounded-lg bg-gradient-to-br ${theme.gradient}`} />
            <span className="text-xs font-bold text-white">CampusGPT</span>
            <span
              className="ml-auto text-[10px] px-2 py-0.5 rounded-full text-gray-300"
              style={{ backgroundColor: theme.primary + "22", border: `1px solid ${theme.primary}44` }}
            >
              Student
            </span>
          </div>
          <div className="p-4 grid grid-cols-3 gap-2">
            {["AI Chat", "Documents", "Analytics"].map((n) => (
              <div key={n} className="p-3 rounded-lg text-center" style={{ backgroundColor: theme.card }}>
                <div className={`h-5 w-5 rounded-lg mx-auto mb-1.5 bg-gradient-to-br ${theme.gradient}`} />
                <span className="text-[10px] text-gray-400">{n}</span>
              </div>
            ))}
          </div>
          <div className="px-4 pb-4">
            <div
              className="h-8 rounded-lg flex items-center justify-center text-[11px] font-semibold text-white"
              style={{ backgroundColor: theme.primary }}
            >
              Ask CampusGPT anything...
            </div>
          </div>
        </div>
      </div>

      {/* Color values */}
      <div className="p-5 bg-[#0f0f1a] border border-white/5 rounded-xl">
        <p className="text-xs font-semibold text-gray-500 uppercase tracking-wider mb-4">Color Values</p>
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          {[
            { label: "Primary Accent", val: theme.primary },
            { label: "Background", val: theme.bg },
            { label: "Card Background", val: theme.card },
          ].map(({ label, val }) => (
            <div key={label}>
              <p className="text-xs text-gray-400 mb-2">{label}</p>
              <div className="flex items-center gap-2 bg-[#07070f] border border-white/10 rounded-lg px-3 py-2">
                <div className="h-5 w-5 rounded border border-white/20 flex-shrink-0" style={{ backgroundColor: val }} />
                <code className="text-xs text-gray-400 flex-1">{val}</code>
                <button type="button" onClick={() => copyText(val)} className="text-gray-500 hover:text-gray-300 transition flex-shrink-0" title="Copy">
                  <Copy className="h-3 w-3" />
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-3 flex-wrap">
        <button
          type="button"
          onClick={handleApply}
          className={`flex items-center gap-2 px-6 py-2.5 rounded-xl text-sm font-semibold transition shadow-lg ${
            saved
              ? "bg-emerald-600 hover:bg-emerald-500 shadow-emerald-600/20"
              : "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-indigo-600/20"
          }`}
        >
          <CheckCircle className="h-4 w-4" />
          {saved ? "Theme Saved ✓" : "Apply Theme"}
        </button>
        <button
          type="button"
          onClick={handleReset}
          className="px-6 py-2.5 bg-white/5 border border-white/10 hover:bg-white/8 rounded-xl text-sm font-medium text-gray-400 hover:text-white transition"
        >
          Reset to Default
        </button>
      </div>
    </div>
  );
}

// ─── Main SuperAdmin Dashboard ─────────────────────────────────────────────────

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
        const res = await adminApi.getStats();
        if (res.data?.data) setLiveStats(res.data.data);
      } catch {
        // Fail silently
      }
    };
    loadStats();
  }, []);

  const OVERVIEW_STATS = [
    { icon: Users, label: "Total Platform Users", value: liveStats.totalUsers || "—", delta: "Active Directory", color: "text-indigo-400", bg: "bg-indigo-500/10" },
    { icon: BarChart3, label: "Active User Accounts", value: liveStats.activeUsers || "—", delta: "Verified Access", color: "text-emerald-400", bg: "bg-emerald-500/10" },
    { icon: Server, label: "Pending Document Reviews", value: liveStats.pendingDocs ?? "0", delta: "Requires Approval", color: "text-amber-400", bg: "bg-amber-500/10" },
    { icon: Shield, label: "Knowledge Index Documents", value: liveStats.totalDocs ?? "0", delta: "Indexed in RAG", color: "text-purple-400", bg: "bg-purple-500/10" },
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
            Full platform control — manage users, features, keys, themes, and monitor system health.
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
            <div key={s.label} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-5 hover:border-white/10 transition-all">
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
      <div className="flex gap-1 p-1 bg-[#0f0f1a] border border-white/5 rounded-xl w-fit overflow-x-auto">
        {TABS.map((tab) => {
          const TIcon = tab.icon;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 whitespace-nowrap ${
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

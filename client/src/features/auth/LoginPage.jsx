import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import { toast } from "react-hot-toast";
import {
  Eye, EyeOff, Loader2, ArrowRight, GraduationCap,
  Brain, FileText, Shield, Sparkles, ChevronRight,
} from "lucide-react";

const FEATURES = [
  { icon: Brain, label: "AI-Powered Chat", desc: "Ask anything about your courses" },
  { icon: FileText, label: "Document Search", desc: "Semantic search across all notes" },
  { icon: Sparkles, label: "Study Planner", desc: "AI-generated study schedules" },
  { icon: Shield, label: "Secure Access", desc: "Role-based enterprise security" },
];

// Animated floating orb
function Orb({ className }) {
  return (
    <div
      className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`}
    />
  );
}

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [focused, setFocused] = useState(null);
  const [formError, setFormError] = useState("");
  const { login, isAuthenticated, error, isLoading, clearError } = useAuthStore();
  const navigate = useNavigate();

  useEffect(() => {
    if (isAuthenticated) {
      navigate("/dashboard", { replace: true });
    }
  }, [isAuthenticated, navigate]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setFormError("");

    if (!email || !email.includes("@")) {
      setFormError("Please enter a valid university email address (e.g. name@university.edu)");
      return;
    }

    if (!password) {
      setFormError("Please enter your password");
      return;
    }

    if (password.length < 6) {
      setFormError("Password must be at least 6 characters long");
      return;
    }

    try {
      await login(email, password, false);
      toast.success("Successfully logged in!");
      navigate("/dashboard", { replace: true });
    } catch (err) {
      console.error("Login failed:", err);
      const errMsg = err.message || error || "Login failed. Please check backend connection.";
      setFormError(errMsg);
      toast.error(errMsg);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070f] flex text-white overflow-hidden">
      {/* ─── Left panel — hero ───────────────── */}
      <div className="hidden lg:flex lg:w-1/2 relative flex-col justify-between p-12 overflow-hidden">
        {/* Background orbs */}
        <Orb className="h-96 w-96 bg-indigo-600 -top-20 -left-20" />
        <Orb className="h-80 w-80 bg-purple-600 bottom-10 right-10" />
        <Orb className="h-64 w-64 bg-pink-600 top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        {/* Content */}
        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">CampusGPT</span>
        </Link>

        <div className="relative z-10 space-y-6">
          <div>
            <h1 className="text-5xl font-extrabold leading-tight tracking-tight">
              Your AI-Powered
              <br />
              <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
                University Portal
              </span>
            </h1>
            <p className="text-gray-400 mt-4 text-lg max-w-md leading-relaxed">
              Access course material, get AI assistance, manage attendance, and collaborate — all in one intelligent platform.
            </p>
          </div>

          <div className="grid grid-cols-2 gap-3 max-w-md">
            {FEATURES.map(({ icon: Icon, label, desc }) => (
              <div
                key={label}
                className="p-4 bg-white/5 border border-white/8 rounded-2xl backdrop-blur-sm hover:bg-white/8 transition"
              >
                <div className="h-8 w-8 rounded-xl bg-indigo-500/20 border border-indigo-500/25 flex items-center justify-center mb-2">
                  <Icon className="h-4 w-4 text-indigo-400" />
                </div>
                <p className="text-sm font-semibold">{label}</p>
                <p className="text-xs text-gray-500 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-gray-600">
          © 2025 CampusGPT · Powered by GPT-4o + RAG
        </p>
      </div>

      {/* ─── Right panel — form ──────────────── */}
      <div className="w-full lg:w-1/2 flex items-center justify-center px-6 py-12 relative">
        {/* Mobile orbs */}
        <Orb className="h-64 w-64 bg-indigo-600 -top-10 -right-10 lg:hidden" />
        <Orb className="h-48 w-48 bg-purple-600 bottom-0 left-0 lg:hidden" />

        <div className="w-full max-w-sm relative z-10">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold">CampusGPT</span>
          </div>

          <div className="mb-8">
            <h2 className="text-3xl font-extrabold tracking-tight">Welcome back</h2>
            <p className="text-gray-400 text-sm mt-2">Sign in to your university account to continue.</p>
          </div>

          {/* Error */}
          {(formError || error) && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-6 flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-red-400 flex-shrink-0" />
              {formError || error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email */}
            <div>
              <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Email Address
              </label>
              <input
                id="login-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                onFocus={() => setFocused("email")}
                onBlur={() => setFocused(null)}
                className={`w-full bg-[#0f0f1a] border rounded-xl px-4 py-3 text-sm focus:outline-none transition ${
                  focused === "email" ? "border-indigo-500 ring-1 ring-indigo-500/20" : "border-white/10 hover:border-white/20"
                }`}
                placeholder="you@university.edu"
                required
                autoComplete="email"
              />
            </div>

            {/* Password */}
            <div>
              <div className="flex justify-between items-center mb-2">
                <label className="block text-xs font-semibold text-gray-400 uppercase tracking-wider">
                  Password
                </label>
                <Link
                  to="/forgot-password"
                  className="text-xs text-indigo-400 hover:text-indigo-300 transition"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <input
                  id="login-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  className={`w-full bg-[#0f0f1a] border rounded-xl pl-4 pr-12 py-3 text-sm focus:outline-none transition ${
                    focused === "password" ? "border-indigo-500 ring-1 ring-indigo-500/20" : "border-white/10 hover:border-white/20"
                  }`}
                  required
                  autoComplete="current-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            {/* Submit */}
            <button
              id="login-submit"
              type="submit"
              disabled={isLoading || !email || !password}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all duration-200 flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Signing in...
                </>
              ) : (
                <>
                  Sign In
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="mt-8 text-center text-sm text-gray-500">
            Don't have an account?{" "}
            <Link to="/register" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
              Create one <ChevronRight className="inline h-3 w-3" />
            </Link>
          </p>

          {/* Demo credentials hint */}
          <div className="mt-6 p-4 bg-white/[0.03] border border-white/8 rounded-xl space-y-2">
            <p className="text-[10px] text-gray-500 font-semibold uppercase tracking-wider text-center mb-3">Demo Accounts — Password: <span className="text-indigo-400">CampusGPT@123</span></p>
            {[
              { role: "🎓 Student",    email: "student@campusgpt.edu" },
              { role: "👨‍🏫 Faculty",   email: "faculty.cs@campusgpt.edu" },
              { role: "🏛️ HOD",        email: "hod.cs@campusgpt.edu" },
              { role: "🔐 Admin",      email: "admin@campusgpt.edu" },
              { role: "👑 Super Admin",email: "superadmin@campusgpt.edu" },
            ].map(({ role, email }) => (
              <button
                key={email}
                type="button"
                onClick={async () => {
                  setEmail(email);
                  setPassword("CampusGPT@123");
                  clearError();
                  setFormError("");
                  try {
                    await login(email, "CampusGPT@123", false);
                    toast.success(`Welcome as ${role}!`);
                    navigate("/dashboard", { replace: true });
                  } catch (err) {
                    console.error("Demo login failed:", err);
                    const msg = err.message || "Demo login failed";
                    setFormError(msg);
                    toast.error(msg);
                  }
                }}
                className="w-full flex items-center justify-between px-3 py-1.5 rounded-lg bg-white/[0.03] hover:bg-indigo-500/10 border border-white/5 hover:border-indigo-500/20 transition group cursor-pointer"
              >
                <span className="text-[10px] text-gray-400 group-hover:text-indigo-300">{role}</span>
                <span className="text-[10px] text-gray-600 group-hover:text-gray-400">{email}</span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

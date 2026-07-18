import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "../../store/authStore.js";
import {
  Eye, EyeOff, Loader2, ArrowRight, GraduationCap,
  User, Mail, Lock, CheckCircle, ChevronRight,
} from "lucide-react";

import toast from "react-hot-toast";

const ROLES = [
  { value: "student", label: "🎓 Student", desc: "Access courses, chat, and AI tools" },
  { value: "faculty", label: "👨‍🏫 Faculty", desc: "Upload material, view analytics" },
  { value: "hod", label: "🏛️ Head of Dept.", desc: "Approve docs, manage faculty" },
];

const DEPARTMENTS = [
  { value: "Computer Science", label: "Computer Science (CS)" },
  { value: "Electrical Engineering", label: "Electrical Engineering (EE)" },
  { value: "Mechanical Engineering", label: "Mechanical Engineering (ME)" },
  { value: "Business Administration", label: "Business Administration (MBA)" },
];

function Orb({ className }) {
  return <div className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`} />;
}

// Password strength checker
function getPasswordStrength(pwd) {
  if (!pwd) return { score: 0, label: "", color: "" };
  let score = 0;
  if (pwd.length >= 8) score++;
  if (/[A-Z]/.test(pwd)) score++;
  if (/[0-9]/.test(pwd)) score++;
  if (/[^A-Za-z0-9]/.test(pwd)) score++;
  const map = [
    { label: "", color: "" },
    { label: "Weak", color: "bg-red-500" },
    { label: "Fair", color: "bg-amber-500" },
    { label: "Good", color: "bg-blue-500" },
    { label: "Strong", color: "bg-emerald-500" },
  ];
  return { score, ...map[score] };
}

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState("student");
  const [department, setDepartment] = useState("Computer Science");
  const [focused, setFocused] = useState(null);
  const [formError, setFormError] = useState("");
  const [successMsg, setSuccessMsg] = useState("");
  const { register, isAuthenticated, error, isLoading, clearError } = useAuthStore();
  const navigate = useNavigate();

  const strength = getPasswordStrength(password);

  useEffect(() => {
    clearError();
    if (isAuthenticated) {
      window.location.href = "/dashboard";
    }
  }, [isAuthenticated, clearError]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    clearError();
    setFormError("");
    setSuccessMsg("");

    if (!name || name.trim().length < 2) {
      setFormError("Please enter your full name (at least 2 characters)");
      return;
    }

    if (!email || !email.includes("@")) {
      setFormError("Please enter a valid email address (e.g. user@university.edu)");
      return;
    }

    if (!password || password.length < 8) {
      setFormError("Password must be at least 8 characters long");
      return;
    }

    try {
      await register(name, email, password, role, department);
      toast.success("Account created successfully! Redirecting...");
      setSuccessMsg(`Account for ${name} (${role.toUpperCase()}) created successfully! Redirecting to dashboard...`);
      setTimeout(() => {
        window.location.href = "/dashboard";
      }, 800);
    } catch (err) {
      const msg = err.response?.data?.message || err.message || "Registration failed";
      setFormError(msg);
      toast.error(msg);
    }
  };

  const inputClass = (field) =>
    `w-full bg-[#0f0f1a] border rounded-xl px-4 py-3 text-sm focus:outline-none transition ${
      focused === field
        ? "border-indigo-500 ring-1 ring-indigo-500/20"
        : "border-white/10 hover:border-white/20"
    }`;

  return (
    <div className="min-h-screen bg-[#07070f] flex text-white overflow-hidden">
      {/* ─── Left decorative panel ────────────── */}
      <div className="hidden lg:flex lg:w-5/12 relative flex-col justify-between p-12 overflow-hidden">
        <Orb className="h-96 w-96 bg-purple-600 -top-20 -left-20" />
        <Orb className="h-72 w-72 bg-indigo-600 bottom-16 right-0" />
        <Orb className="h-56 w-56 bg-pink-600 top-1/3 left-1/3" />

        <div
          className="absolute inset-0 opacity-[0.03]"
          style={{
            backgroundImage: "linear-gradient(rgba(255,255,255,.1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,.1) 1px, transparent 1px)",
            backgroundSize: "40px 40px",
          }}
        />

        <Link to="/" className="relative z-10 flex items-center gap-3">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <GraduationCap className="h-5 w-5 text-white" />
          </div>
          <span className="text-xl font-bold tracking-tight">CampusGPT</span>
        </Link>

        <div className="relative z-10 space-y-6">
          <h2 className="text-4xl font-extrabold leading-tight">
            Join the{" "}
            <span className="bg-gradient-to-r from-indigo-400 to-pink-400 bg-clip-text text-transparent">
              smartest campus
            </span>{" "}
            in the world.
          </h2>
          <p className="text-gray-400 text-base max-w-xs leading-relaxed">
            Access AI-powered study tools, document knowledge base, and attendance tracking.
          </p>

          {/* Progress steps */}
          <div className="space-y-3 max-w-xs">
            {[
              { step: "1", label: "Create your account", done: true },
              { step: "2", label: "Start learning with AI", done: true },
            ].map((s) => (
              <div key={s.step} className="flex items-center gap-3">
                <div className={`h-7 w-7 rounded-full flex items-center justify-center text-xs font-bold shrink-0 ${
                  s.done ? "bg-indigo-600 text-white" : "bg-white/10 text-gray-400"
                }`}>
                  {s.done ? <CheckCircle className="h-4 w-4" /> : s.step}
                </div>
                <p className={`text-sm ${s.done ? "text-white font-medium" : "text-gray-500"}`}>{s.label}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="relative z-10 text-xs text-gray-600">© 2025 CampusGPT · Enterprise LMS</p>
      </div>

      {/* ─── Right panel — form ──────────────── */}
      <div className="w-full lg:w-7/12 flex items-center justify-center px-6 py-10 relative overflow-y-auto">
        <Orb className="h-64 w-64 bg-indigo-600 -top-10 right-0 lg:hidden" />

        <div className="w-full max-w-sm relative z-10">
          {/* Mobile logo */}
          <div className="flex items-center gap-3 mb-8 lg:hidden">
            <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
              <GraduationCap className="h-4 w-4 text-white" />
            </div>
            <span className="text-lg font-bold">CampusGPT</span>
          </div>

          <div className="mb-7">
            <h2 className="text-2xl font-extrabold tracking-tight">Create your account</h2>
            <p className="text-gray-400 text-sm mt-1.5">Get started with your university AI platform.</p>
          </div>

          {/* Success banner */}
          {successMsg && (
            <div className="bg-emerald-500/10 border border-emerald-500/25 text-emerald-300 text-sm rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
              <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
              {successMsg}
            </div>
          )}

          {/* Error */}
          {(formError || error) && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
              <div className="h-1.5 w-1.5 rounded-full bg-red-400 flex-shrink-0" />
              {formError || error}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Name */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Full Name</label>
              <div className="relative">
                <User className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                <input
                  id="register-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  onFocus={() => setFocused("name")}
                  onBlur={() => setFocused(null)}
                  className={inputClass("name").replace("px-4", "pl-10 pr-4")}
                  placeholder="Your full name"
                  required
                  autoComplete="name"
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                <input
                  id="register-email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused("email")}
                  onBlur={() => setFocused(null)}
                  className={inputClass("email").replace("px-4", "pl-10 pr-4")}
                  placeholder="you@university.edu"
                  required
                  autoComplete="email"
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Password</label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                <input
                  id="register-password"
                  type={showPassword ? "text" : "password"}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused("password")}
                  onBlur={() => setFocused(null)}
                  className={inputClass("password").replace("px-4", "pl-10 pr-12")}
                  placeholder="Min. 8 characters"
                  required
                  minLength={8}
                  autoComplete="new-password"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition"
                  tabIndex={-1}
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
              {/* Strength bar */}
              {password && (
                <div className="mt-2 flex items-center gap-2">
                  <div className="flex gap-1 flex-1">
                    {[1, 2, 3, 4].map((i) => (
                      <div
                        key={i}
                        className={`h-1 flex-1 rounded-full transition-all duration-300 ${
                          i <= strength.score ? strength.color : "bg-white/10"
                        }`}
                      />
                    ))}
                  </div>
                  <span className="text-[10px] text-gray-400 w-12 text-right">{strength.label}</span>
                </div>
              )}
            </div>

            {/* Student account notice */}
            <div className="bg-indigo-500/10 border border-indigo-500/20 text-indigo-300 text-xs rounded-xl p-3 flex items-center justify-between">
              <span className="font-medium">Account Type:</span>
              <span className="font-bold bg-indigo-600/30 px-2 py-0.5 rounded-md border border-indigo-500/30 text-indigo-200">🎓 Student Portal</span>
            </div>

            {/* Department */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Department</label>
              <select
                id="register-department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                onFocus={() => setFocused("dept")}
                onBlur={() => setFocused(null)}
                className={`${inputClass("dept")} cursor-pointer`}
              >
                {DEPARTMENTS.map((d) => (
                  <option key={d.value} value={d.value} className="bg-[#0f0f1a] text-white">
                    {d.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Submit */}
            <button
              id="register-submit"
              type="submit"
              disabled={isLoading || !name || !email || !password}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all duration-200 flex items-center justify-center gap-2 group mt-1"
            >
              {isLoading ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Creating account...
                </>
              ) : (
                <>
                  Create Account
                  <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
                </>
              )}
            </button>
          </form>

          <p className="mt-6 text-center text-sm text-gray-500">
            Already have an account?{" "}
            <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-medium transition">
              Sign in <ChevronRight className="inline h-3 w-3" />
            </Link>
          </p>

          <p className="mt-4 text-center text-[10px] text-gray-600 leading-relaxed">
            By registering you agree to our Terms of Service and Privacy Policy.
          </p>
        </div>
      </div>
    </div>
  );
}

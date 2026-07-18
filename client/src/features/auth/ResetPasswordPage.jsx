import React, { useState } from "react";
import { useSearchParams, useNavigate, Link } from "react-router-dom";
import { Eye, EyeOff, Lock, ArrowRight, CheckCircle, Loader2, GraduationCap } from "lucide-react";
import api from "../../lib/axios.js";

function Orb({ className }) {
  return <div className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`} />;
}

function StrengthBar({ password }) {
  let score = 0;
  if (password.length >= 8) score++;
  if (/[A-Z]/.test(password)) score++;
  if (/[0-9]/.test(password)) score++;
  if (/[^A-Za-z0-9]/.test(password)) score++;
  const colors = ["bg-red-500", "bg-amber-500", "bg-blue-500", "bg-emerald-500"];
  const labels = ["Weak", "Fair", "Good", "Strong"];
  if (!password) return null;
  return (
    <div className="mt-2 flex items-center gap-2">
      <div className="flex gap-1 flex-1">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className={`h-1 flex-1 rounded-full transition-all duration-300 ${i <= score ? colors[score - 1] : "bg-white/10"}`} />
        ))}
      </div>
      <span className="text-[10px] text-gray-400 w-10 text-right">{labels[score - 1] || ""}</span>
    </div>
  );
}

export default function ResetPasswordPage() {
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPwd, setShowPwd] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [done, setDone] = useState(false);

  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const token = searchParams.get("token") || "";

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (password !== confirmPassword) { setError("Passwords do not match"); return; }
    setIsLoading(true);
    setError("");
    try {
      const response = await api.post("/auth/reset-password", { token, password });
      setMessage(response.data.message || "Password reset successfully!");
      setDone(true);
      setTimeout(() => navigate("/login"), 3000);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reset password");
    } finally {
      setIsLoading(false);
    }
  };

  const match = confirmPassword && password === confirmPassword;
  const mismatch = confirmPassword && password !== confirmPassword;

  return (
    <div className="min-h-screen bg-[#07070f] flex items-center justify-center px-4 text-white relative overflow-hidden">
      <Orb className="h-80 w-80 bg-purple-600 -top-20 -left-20" />
      <Orb className="h-64 w-64 bg-indigo-600 bottom-0 right-0" />

      <div className="w-full max-w-md relative z-10">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold">CampusGPT</span>
        </Link>

        <div className="bg-[#0f0f1a] border border-white/8 rounded-2xl p-8 shadow-2xl">
          {!done ? (
            <>
              <div className="mb-7">
                <div className="h-12 w-12 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center mb-5">
                  <Lock className="h-5 w-5 text-indigo-400" />
                </div>
                <h2 className="text-2xl font-extrabold">Set new password</h2>
                <p className="text-gray-400 text-sm mt-2">Choose a strong password you haven't used before.</p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">New Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                    <input
                      type={showPwd ? "text" : "password"}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="w-full bg-[#07070f] border border-white/10 hover:border-white/20 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 rounded-xl pl-10 pr-12 py-3 text-sm focus:outline-none transition"
                      placeholder="Min. 8 characters"
                      required
                      minLength={8}
                    />
                    <button type="button" onClick={() => setShowPwd(!showPwd)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition" tabIndex={-1}>
                      {showPwd ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                  </div>
                  <StrengthBar password={password} />
                </div>

                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">Confirm Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                    <input
                      type={showConfirm ? "text" : "password"}
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      className={`w-full bg-[#07070f] border rounded-xl pl-10 pr-12 py-3 text-sm focus:outline-none transition ${
                        match ? "border-emerald-500/50" : mismatch ? "border-red-500/50" : "border-white/10 hover:border-white/20 focus:border-indigo-500"
                      }`}
                      placeholder="Re-enter password"
                      required
                    />
                    <button type="button" onClick={() => setShowConfirm(!showConfirm)} className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-500 hover:text-white transition" tabIndex={-1}>
                      {showConfirm ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                    </button>
                    {match && <CheckCircle className="absolute right-10 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-emerald-400" />}
                  </div>
                  {mismatch && <p className="text-xs text-red-400 mt-1.5">Passwords don't match</p>}
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !password || !confirmPassword}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 group mt-1"
                >
                  {isLoading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Resetting...</>
                  ) : (
                    <>Reset Password <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" /></>
                  )}
                </button>
              </form>
            </>
          ) : (
            <div className="text-center py-4">
              <div className="h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="h-7 w-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Password reset!</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                Your password has been updated successfully.<br />
                Redirecting you to login in a moment...
              </p>
              <Link to="/login" className="inline-flex items-center gap-1.5 mt-5 px-5 py-2.5 bg-indigo-600/20 border border-indigo-500/30 text-indigo-400 rounded-xl text-sm font-medium hover:bg-indigo-600/30 transition">
                Go to Login <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useRef } from "react";
import { useLocation, useNavigate, Link } from "react-router-dom";
import { ArrowLeft, ArrowRight, CheckCircle, Loader2, GraduationCap, RefreshCw } from "lucide-react";
import { useAuthStore } from "../../store/authStore.js";
import api from "../../lib/axios.js";
import toast from "react-hot-toast";

function Orb({ className }) {
  return <div className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`} />;
}

export default function VerifyOtpPage() {
  const [digits, setDigits] = useState(["", "", "", "", "", ""]);
  const [isResending, setIsResending] = useState(false);
  const inputRefs = useRef([]);
  const location = useLocation();
  const navigate = useNavigate();
  const { verifyOtp, error, isLoading, clearError } = useAuthStore();

  const [email, setEmail] = useState(
    () => location.state?.email || localStorage.getItem("pendingVerificationEmail") || ""
  );
  const [showEmailField, setShowEmailField] = useState(!email);

  const otp = digits.join("");

  // Handle digit input with auto-advance
  const handleDigitChange = (index, value) => {
    const clean = value.replace(/\D/g, "").slice(-1);
    const next = [...digits];
    next[index] = clean;
    setDigits(next);
    if (clean && index < 5) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (index, e) => {
    if (e.key === "Backspace" && !digits[index] && index > 0) {
      inputRefs.current[index - 1]?.focus();
    }
  };

  // Handle paste — distribute across boxes
  const handlePaste = (e) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;
    const next = [...digits];
    pasted.split("").forEach((ch, i) => { if (i < 6) next[i] = ch; });
    setDigits(next);
    const lastFilled = Math.min(pasted.length, 5);
    inputRefs.current[lastFilled]?.focus();
  };

  const handleSubmit = async (e) => {
    e?.preventDefault();
    if (otp.length !== 6) return;
    clearError();
    try {
      await verifyOtp(email, otp);
      localStorage.removeItem("pendingVerificationEmail");
      navigate("/login", { state: { verified: true } });
    } catch (err) {
      console.error(err);
      if (err.message === "Email already verified") {
        localStorage.removeItem("pendingVerificationEmail");
        setTimeout(() => navigate("/login"), 1500);
      }
    }
  };

  const handleResend = async () => {
    if (!email) { toast.error("Enter your email first"); return; }
    setIsResending(true);
    try {
      await api.post("/auth/resend-otp", { email });
      toast.success("OTP resent! Check your inbox.");
      setDigits(["", "", "", "", "", ""]);
      inputRefs.current[0]?.focus();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to resend OTP");
    } finally {
      setIsResending(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070f] flex items-center justify-center px-4 text-white relative overflow-hidden">
      <Orb className="h-80 w-80 bg-indigo-600 top-0 right-0" />
      <Orb className="h-64 w-64 bg-pink-600 bottom-0 left-0" />

      <div className="w-full max-w-sm relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold">CampusGPT</span>
        </Link>

        <div className="bg-[#0f0f1a] border border-white/8 rounded-2xl p-8 shadow-2xl">
          {/* Header */}
          <div className="text-center mb-7">
            <div className="h-14 w-14 rounded-2xl bg-indigo-500/15 border border-indigo-500/25 flex items-center justify-center mx-auto mb-5">
              <span className="text-2xl">📬</span>
            </div>
            <h2 className="text-2xl font-extrabold">Verify your email</h2>
            {email && !showEmailField ? (
              <p className="text-gray-400 text-sm mt-2">
                We sent a 6-digit code to{" "}
                <span className="text-white font-medium">{email}</span>.{" "}
                <button
                  onClick={() => setShowEmailField(true)}
                  className="text-indigo-400 hover:text-indigo-300 text-xs underline transition"
                >
                  Change
                </button>
              </p>
            ) : (
              <p className="text-gray-400 text-sm mt-2">Enter your email and the verification code we sent you.</p>
            )}
          </div>

          {/* Error */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5 text-center">
              {error}
              {error === "Email already verified" && (
                <div className="mt-2">
                  <Link to="/login" className="text-indigo-400 hover:text-indigo-300 font-semibold underline text-xs">
                    Go to Login →
                  </Link>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-5">
            {/* Email field (conditional) */}
            {showEmailField && (
              <div>
                <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-1.5">Email Address</label>
                <input
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full bg-[#07070f] border border-white/10 hover:border-white/20 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 rounded-xl px-4 py-3 text-sm focus:outline-none transition"
                  placeholder="you@university.edu"
                  required
                />
              </div>
            )}

            {/* OTP boxes */}
            <div>
              <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-3 text-center">
                Verification Code
              </label>
              <div className="flex gap-2 justify-center" onPaste={handlePaste}>
                {digits.map((d, i) => (
                  <input
                    key={i}
                    ref={(el) => (inputRefs.current[i] = el)}
                    type="text"
                    inputMode="numeric"
                    maxLength={1}
                    value={d}
                    onChange={(e) => handleDigitChange(i, e.target.value)}
                    onKeyDown={(e) => handleKeyDown(i, e)}
                    className={`w-11 h-13 text-center text-xl font-bold rounded-xl border bg-[#07070f] focus:outline-none transition ${
                      d
                        ? "border-indigo-500 bg-indigo-500/5 text-white"
                        : "border-white/10 text-gray-300 hover:border-white/20 focus:border-indigo-500"
                    }`}
                    style={{ height: "52px" }}
                  />
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={isLoading || otp.length !== 6}
              className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 group"
            >
              {isLoading ? (
                <><Loader2 className="h-4 w-4 animate-spin" /> Verifying...</>
              ) : (
                <>Verify & Activate <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" /></>
              )}
            </button>
          </form>

          {/* Resend */}
          <div className="mt-6 text-center">
            <p className="text-sm text-gray-500">
              Didn't receive the code?{" "}
              <button
                onClick={handleResend}
                disabled={isResending}
                className="text-indigo-400 hover:text-indigo-300 font-medium transition inline-flex items-center gap-1"
              >
                {isResending ? (
                  <><Loader2 className="h-3 w-3 animate-spin" /> Sending...</>
                ) : (
                  <><RefreshCw className="h-3 w-3" /> Resend OTP</>
                )}
              </button>
            </p>
          </div>
        </div>

        <Link
          to="/login"
          className="flex items-center justify-center gap-2 mt-5 text-sm text-gray-500 hover:text-white transition"
        >
          <ArrowLeft className="h-3.5 w-3.5" /> Back to sign in
        </Link>
      </div>
    </div>
  );
}

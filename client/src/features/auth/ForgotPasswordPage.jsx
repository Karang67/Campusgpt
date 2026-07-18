import React, { useState } from "react";
import { Link } from "react-router-dom";
import { Mail, ArrowRight, ArrowLeft, CheckCircle, Loader2, GraduationCap } from "lucide-react";
import api from "../../lib/axios.js";

function Orb({ className }) {
  return <div className={`absolute rounded-full blur-3xl opacity-20 pointer-events-none ${className}`} />;
}

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [sent, setSent] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsLoading(true);
    setError("");
    setMessage("");
    try {
      const response = await api.post("/auth/forgot-password", { email });
      setMessage(response.data.message || "Reset link sent to your email.");
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to send reset link");
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#07070f] flex items-center justify-center px-4 text-white relative overflow-hidden">
      <Orb className="h-80 w-80 bg-indigo-600 -top-20 -right-20" />
      <Orb className="h-64 w-64 bg-purple-600 bottom-0 left-0" />

      <div className="w-full max-w-md relative z-10">
        {/* Logo */}
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg">
            <GraduationCap className="h-4 w-4 text-white" />
          </div>
          <span className="text-lg font-bold">CampusGPT</span>
        </Link>

        <div className="bg-[#0f0f1a] border border-white/8 rounded-2xl p-8 shadow-2xl backdrop-blur-sm">
          {!sent ? (
            <>
              <div className="mb-7">
                <h2 className="text-2xl font-extrabold">Forgot password?</h2>
                <p className="text-gray-400 text-sm mt-2 leading-relaxed">
                  No worries — enter your email and we'll send you a secure reset link.
                </p>
              </div>

              {error && (
                <div className="bg-red-500/10 border border-red-500/20 text-red-400 text-sm rounded-xl px-4 py-3 mb-5 flex items-center gap-2">
                  <div className="h-1.5 w-1.5 rounded-full bg-red-400 shrink-0" />
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-semibold text-gray-400 uppercase tracking-wider mb-2">
                    Email Address
                  </label>
                  <div className="relative">
                    <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 h-3.5 w-3.5 text-gray-500" />
                    <input
                      type="email"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="w-full bg-[#07070f] border border-white/10 hover:border-white/20 focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500/20 rounded-xl pl-10 pr-4 py-3 text-sm focus:outline-none transition"
                      placeholder="you@university.edu"
                      required
                      autoComplete="email"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={isLoading || !email}
                  className="w-full py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/25 transition-all flex items-center justify-center gap-2 group"
                >
                  {isLoading ? (
                    <><Loader2 className="h-4 w-4 animate-spin" /> Sending link...</>
                  ) : (
                    <>Send Reset Link <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" /></>
                  )}
                </button>
              </form>
            </>
          ) : (
            /* Success state */
            <div className="text-center py-4">
              <div className="h-14 w-14 rounded-2xl bg-emerald-500/15 border border-emerald-500/25 flex items-center justify-center mx-auto mb-5">
                <CheckCircle className="h-7 w-7 text-emerald-400" />
              </div>
              <h3 className="text-xl font-bold mb-2">Check your inbox</h3>
              <p className="text-gray-400 text-sm leading-relaxed">
                We sent a password reset link to{" "}
                <span className="text-white font-medium">{email}</span>.<br />
                The link expires in 1 hour.
              </p>
              <p className="text-xs text-gray-600 mt-4">
                Didn't receive it?{" "}
                <button
                  onClick={() => setSent(false)}
                  className="text-indigo-400 hover:text-indigo-300 transition"
                >
                  Try again
                </button>
              </p>
            </div>
          )}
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

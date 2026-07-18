import React, { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { GraduationCap, ArrowRight, Menu, X, Sparkles } from "lucide-react";
import { useAuthStore } from "../../store/authStore.js";

export default function PublicHeader() {
  const { isAuthenticated, user } = useAuthStore();
  const location = useLocation();
  const [mobileMenu, setMobileMenu] = useState(false);

  const navLinks = [
    { name: "Features", path: "/features" },
    { name: "How It Works", path: "/how-it-works" },
    { name: "Roles", path: "/roles" },
    { name: "Pricing", path: "/pricing" },
    { name: "FAQ", path: "/faq" },
  ];

  const getDashboardRoute = () => {
    if (!user?.role) return "/dashboard";
    if (user.role === "student") return "/student";
    if (user.role === "faculty") return "/faculty";
    if (user.role === "hod") return "/hod";
    if (user.role === "admin") return "/admin";
    if (user.role === "super_admin") return "/super-admin";
    return "/dashboard";
  };

  return (
    <header className="sticky top-0 z-50 backdrop-blur-xl bg-[#07070f]/80 border-b border-white/5">
      <div className="max-w-7xl mx-auto px-6 h-18 flex items-center justify-between py-4">
        {/* Brand */}
        <Link to="/" className="flex items-center gap-3 group">
          <div className="h-10 w-10 rounded-xl bg-gradient-to-br from-indigo-500 via-purple-500 to-pink-500 p-0.5 shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform duration-200">
            <div className="h-full w-full bg-[#07070f] rounded-[10px] flex items-center justify-center">
              <GraduationCap className="h-5 w-5 text-indigo-400" />
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-extrabold text-lg tracking-tight bg-gradient-to-r from-indigo-400 via-purple-300 to-pink-400 bg-clip-text text-transparent">
              CampusGPT
            </span>
            <span className="text-[10px] text-gray-500 font-medium tracking-wide uppercase">AI Knowledge Engine</span>
          </div>
        </Link>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-1 bg-white/3 border border-white/8 rounded-full px-4 py-1.5 backdrop-blur-md">
          {navLinks.map((link) => {
            const isActive = location.pathname === link.path;
            return (
              <Link
                key={link.path}
                to={link.path}
                className={`px-4 py-1.5 rounded-full text-xs font-medium transition-all duration-200 ${
                  isActive
                    ? "bg-indigo-600/30 text-indigo-300 border border-indigo-500/30 shadow-sm"
                    : "text-gray-400 hover:text-white hover:bg-white/5"
                }`}
              >
                {link.name}
              </Link>
            );
          })}
        </nav>

        {/* Actions */}
        <div className="hidden md:flex items-center gap-3">
          {isAuthenticated ? (
            <Link
              to={getDashboardRoute()}
              className="flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition duration-200"
            >
              <Sparkles className="h-3.5 w-3.5 text-indigo-200" />
              Go to Dashboard
            </Link>
          ) : (
            <>
              <Link
                to="/login"
                className="px-4 py-2.5 text-xs font-medium text-gray-300 hover:text-white transition"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                className="flex items-center gap-1.5 px-4 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/25 transition duration-200 group"
              >
                Get Started
                <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
              </Link>
            </>
          )}
        </div>

        {/* Mobile menu button */}
        <button
          onClick={() => setMobileMenu(!mobileMenu)}
          className="md:hidden p-2 text-gray-400 hover:text-white rounded-xl bg-white/5 border border-white/10"
        >
          {mobileMenu ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile Drawer */}
      {mobileMenu && (
        <div className="md:hidden border-b border-white/10 bg-[#0f0f1a] px-6 py-4 space-y-3 animate-in slide-in-from-top-2 duration-200">
          {navLinks.map((link) => (
            <Link
              key={link.path}
              to={link.path}
              onClick={() => setMobileMenu(false)}
              className="block text-sm font-medium text-gray-300 hover:text-white py-1.5"
            >
              {link.name}
            </Link>
          ))}
          <div className="pt-3 border-t border-white/10 flex flex-col gap-2">
            {isAuthenticated ? (
              <Link
                to={getDashboardRoute()}
                onClick={() => setMobileMenu(false)}
                className="w-full text-center py-2.5 bg-indigo-600 rounded-xl text-xs font-semibold"
              >
                Go to Dashboard
              </Link>
            ) : (
              <>
                <Link
                  to="/login"
                  onClick={() => setMobileMenu(false)}
                  className="w-full text-center py-2.5 bg-white/5 border border-white/10 rounded-xl text-xs font-medium text-gray-300"
                >
                  Sign In
                </Link>
                <Link
                  to="/register"
                  onClick={() => setMobileMenu(false)}
                  className="w-full text-center py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-xl text-xs font-semibold"
                >
                  Get Started
                </Link>
              </>
            )}
          </div>
        </div>
      )}
    </header>
  );
}

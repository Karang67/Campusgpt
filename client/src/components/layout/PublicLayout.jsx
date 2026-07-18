import React from "react";
import { Link } from "react-router-dom";
import { GraduationCap, Globe, Lock, Shield, ExternalLink, Code2 } from "lucide-react";
import PublicHeader from "./PublicHeader.jsx";

function PublicFooter() {
  const cols = [
    {
      heading: "Product",
      links: [
        { label: "Features", path: "/features" },
        { label: "How It Works", path: "/how-it-works" },
        { label: "Pricing", path: "/pricing" },
        { label: "Roles", path: "/roles" },
      ],
    },
    {
      heading: "Company",
      links: [
        { label: "About", path: "/about" },
        { label: "Blog", path: "#" },
        { label: "Careers", path: "/careers" },
        { label: "Contact", path: "/contact" },
      ],
    },
    {
      heading: "Legal",
      links: [
        { label: "Privacy Policy", path: "/privacy" },
        { label: "Terms of Service", path: "/terms" },
        { label: "Cookie Policy", path: "/cookies" },
        { label: "Security", path: "/security" },
      ],
    },
  ];

  return (
    <footer className="border-t border-white/5 py-16 px-6 mt-auto">
      <div className="max-w-6xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-10 mb-12">
          {/* Brand */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/" className="flex items-center gap-2.5 mb-4 group w-fit">
              <div className="h-9 w-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center shadow-lg shadow-indigo-500/20 group-hover:scale-105 transition-transform">
                <GraduationCap className="h-4.5 w-4.5 text-white" />
              </div>
              <span className="font-extrabold text-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
                CampusGPT
              </span>
            </Link>
            <p className="text-xs text-gray-500 leading-relaxed max-w-[180px]">
              AI-powered knowledge assistant for the modern university.
            </p>
            <div className="flex items-center gap-3 mt-5">
              {[ExternalLink, Code2, Globe].map((Icon, i) => (
                <a
                  key={i}
                  href="#"
                  className="h-8 w-8 rounded-lg bg-white/5 border border-white/8 flex items-center justify-center text-gray-500 hover:text-white hover:bg-white/10 transition"
                >
                  <Icon className="h-3.5 w-3.5" />
                </a>
              ))}
            </div>
          </div>

          {/* Columns */}
          {cols.map((col) => (
            <div key={col.heading}>
              <p className="text-[10px] font-bold text-gray-300 uppercase tracking-[0.15em] mb-4">
                {col.heading}
              </p>
              <ul className="space-y-3">
                {col.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.path}
                      className="text-xs text-gray-500 hover:text-gray-200 transition duration-150"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Bottom bar */}
        <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600">
          <span>© 2026 CampusGPT. All rights reserved.</span>
          <div className="flex items-center gap-5">
            <span className="flex items-center gap-1.5">
              <Globe className="h-3 w-3" /> English
            </span>
            <span className="flex items-center gap-1.5">
              <Lock className="h-3 w-3" /> SOC 2 Compliant
            </span>
            <span className="flex items-center gap-1.5">
              <Shield className="h-3 w-3" /> GDPR Ready
            </span>
          </div>
        </div>
      </div>
    </footer>
  );
}

export default function PublicLayout({ children }) {
  return (
    <div className="min-h-screen bg-[#07070f] text-white flex flex-col">
      <PublicHeader />
      <main className="flex-1">{children}</main>
      <PublicFooter />
    </div>
  );
}

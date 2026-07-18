import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Cookie, Settings, BarChart3, Shield, Lock } from "lucide-react";
import PublicLayout from "../../components/layout/PublicLayout.jsx";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
function Section({ children, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return <motion.section ref={ref} initial="hidden" animate={inView ? "visible" : "hidden"} className={className}>{children}</motion.section>;
}

const COOKIE_TYPES = [
  {
    icon: Lock, name: "Strictly Necessary", required: true, color: "text-emerald-400", bg: "bg-emerald-500/10",
    description: "These cookies are essential for the platform to function. They enable authentication, security, and session management.",
    examples: ["JWT session tokens (HTTP-only cookies)", "CSRF protection tokens", "Security rate-limit identifiers"],
  },
  {
    icon: Settings, name: "Functional", required: false, color: "text-blue-400", bg: "bg-blue-500/10",
    description: "These cookies remember your preferences and settings to improve your experience.",
    examples: ["Dark/light theme preference", "Language settings", "Dashboard layout preferences", "Notification preferences"],
  },
  {
    icon: BarChart3, name: "Analytics", required: false, color: "text-purple-400", bg: "bg-purple-500/10",
    description: "We use anonymised analytics to understand how the platform is used and where we can improve.",
    examples: ["Page visit counts (anonymised)", "Feature usage frequency", "Error tracking (no personal data)", "Performance timing metrics"],
  },
];

export default function CookiePolicyPage() {
  return (
    <PublicLayout>
      <section className="relative py-24 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[400px] w-[600px] rounded-full bg-indigo-600/8 blur-[100px]" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-[0.15em] bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              <Cookie className="h-3 w-3" /> Legal
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-5 text-4xl md:text-5xl font-extrabold tracking-tight">
            Cookie Policy
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-4 text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
            CampusGPT uses a small number of cookies to keep you signed in, remember your preferences, and help us improve the platform.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-2 text-xs text-gray-600">
            Last updated: 1 January 2026
          </motion.p>
        </div>
      </section>

      <Section className="py-10 px-6 pb-24">
        <div className="max-w-3xl mx-auto space-y-6">
          {/* What are cookies? */}
          <motion.div variants={fadeUp} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-7">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-9 w-9 rounded-xl bg-amber-500/10 border border-amber-500/15 flex items-center justify-center">
                <Cookie className="h-4.5 w-4.5 text-amber-400" />
              </div>
              <h2 className="font-bold text-white text-base">What are cookies?</h2>
            </div>
            <p className="text-xs text-gray-400 leading-relaxed">
              Cookies are small text files stored in your browser when you visit a website. They allow the website to remember information about your visit — such as your login status and preferences — to make your next visit easier and the site more useful to you. CampusGPT uses only the minimum number of cookies required to operate the platform securely.
            </p>
          </motion.div>

          {/* Cookie types */}
          {COOKIE_TYPES.map((c) => (
            <motion.div key={c.name} variants={fadeUp} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-7">
              <div className="flex items-start justify-between gap-4 mb-4">
                <div className="flex items-center gap-3">
                  <div className={`h-9 w-9 rounded-xl ${c.bg} flex items-center justify-center flex-shrink-0`}>
                    <c.icon className={`h-4.5 w-4.5 ${c.color}`} />
                  </div>
                  <h2 className="font-bold text-white text-base">{c.name}</h2>
                </div>
                <span className={`text-[10px] font-bold px-2.5 py-1 rounded-full border ${c.required ? "bg-emerald-500/10 text-emerald-400 border-emerald-500/20" : "bg-white/5 text-gray-500 border-white/8"}`}>
                  {c.required ? "Required" : "Optional"}
                </span>
              </div>
              <p className="text-xs text-gray-400 leading-relaxed mb-4">{c.description}</p>
              <div>
                <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-2">Examples</p>
                <ul className="space-y-1.5">
                  {c.examples.map((ex) => (
                    <li key={ex} className="flex items-start gap-2 text-xs text-gray-500">
                      <span className={`h-1.5 w-1.5 rounded-full ${c.bg.replace("bg-", "bg-")} flex-shrink-0 mt-1.5`} style={{ background: "currentColor", opacity: 0.6 }} />
                      {ex}
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          ))}

          {/* Managing cookies */}
          <motion.div variants={fadeUp} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-7">
            <div className="flex items-center gap-3 mb-4">
              <div className="h-9 w-9 rounded-xl bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center">
                <Shield className="h-4.5 w-4.5 text-indigo-400" />
              </div>
              <h2 className="font-bold text-white text-base">Managing Your Cookie Preferences</h2>
            </div>
            <div className="space-y-3 text-xs text-gray-400 leading-relaxed">
              <p>You can control non-essential cookies through your browser settings. Most browsers allow you to refuse or delete cookies. Note that disabling strictly necessary cookies will prevent you from logging in.</p>
              <p>To manage cookies in your browser:</p>
              <ul className="space-y-1.5 ml-4">
                {["Chrome: Settings → Privacy and Security → Cookies", "Firefox: Options → Privacy & Security → Cookies and Site Data", "Safari: Preferences → Privacy → Manage Website Data", "Edge: Settings → Privacy, search, and services → Cookies"].map((b) => (
                  <li key={b} className="flex items-start gap-2">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500/60 flex-shrink-0 mt-1.5" />
                    {b}
                  </li>
                ))}
              </ul>
              <p>For questions about our cookie practices, contact privacy@campusgpt.in.</p>
            </div>
          </motion.div>
        </div>
      </Section>
    </PublicLayout>
  );
}

import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  UserPlus, BookOpen, Brain, Zap, CheckCircle, ArrowRight,
  GraduationCap, Shield, Search, Upload, Bell, BarChart3,
  ChevronRight, Play,
} from "lucide-react";
import PublicLayout from "../../components/layout/PublicLayout.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.1 } } };

function Section({ children, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return (
    <motion.section ref={ref} initial="hidden" animate={inView ? "visible" : "hidden"} className={className}>
      {children}
    </motion.section>
  );
}

function Tag({ children }) {
  return (
    <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-[0.15em] bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
      {children}
    </span>
  );
}

const STEPS = [
  {
    step: "01",
    icon: UserPlus,
    title: "Create Your Account",
    description:
      "Register as a Student, or get invited as Faculty/HOD by your department administrator. Your role determines what you can see and do.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
    details: [
      "Students self-register with department selection",
      "Faculty accounts created by HOD from their dashboard",
      "HOD accounts created by Admin",
      "Secure JWT auth with OTP verification",
    ],
  },
  {
    step: "02",
    icon: Upload,
    title: "Faculty Upload Knowledge",
    description:
      "Faculty members upload notes, syllabi, lab manuals, and circulars. HODs review and approve documents before they become visible to students.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    details: [
      "Drag-and-drop PDF, DOCX upload interface",
      "Tag documents with subject, course, and semester",
      "HOD approval workflow for quality control",
      "Department-level visibility scoping",
    ],
  },
  {
    step: "03",
    icon: Brain,
    title: "AI Indexes Everything",
    description:
      "CampusGPT's AI engine reads and indexes every uploaded document, building a semantic knowledge base scoped to your university.",
    color: "text-violet-400",
    bg: "bg-violet-500/10",
    border: "border-violet-500/20",
    details: [
      "Full-text indexing with keyword & semantic search",
      "Automatic metadata extraction (title, topic, type)",
      "Cross-document knowledge linking",
      "Updates in real-time when new docs are approved",
    ],
  },
  {
    step: "04",
    icon: Search,
    title: "Students Search & Chat",
    description:
      "Students ask questions in natural language, search the knowledge base, or chat directly with any PDF — getting instant, accurate answers.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    details: [
      "AI chat answers questions from uploaded documents",
      "PDF Chat for interactive study sessions",
      "Smart search with type & department filters",
      "Study planner + placement prep tools",
    ],
  },
  {
    step: "05",
    icon: BarChart3,
    title: "Admins Gain Insights",
    description:
      "HODs and Admins get real-time analytics on document usage, student engagement, AI interactions, and system health.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    details: [
      "Document view counts and engagement rates",
      "AI query trends by subject and department",
      "User growth and onboarding metrics",
      "System audit logs for security compliance",
    ],
  },
];

const TECH_STACK = [
  { label: "React + Vite", desc: "Lightning-fast frontend SPA" },
  { label: "Node.js + Express", desc: "Scalable REST API backend" },
  { label: "MongoDB Atlas", desc: "Cloud-native database" },
  { label: "JWT Auth", desc: "Secure session management" },
  { label: "Socket.io", desc: "Real-time notifications" },
  { label: "Framer Motion", desc: "Fluid UI animations" },
];

export default function HowItWorksPage() {
  return (
    <PublicLayout>
      {/* ── Hero ── */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-indigo-600/10 blur-[120px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Tag><Play className="h-3 w-3" /> How It Works</Tag>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
          >
            From sign-up to{" "}
            <span className="bg-gradient-to-r from-purple-400 via-indigo-400 to-cyan-400 bg-clip-text text-transparent">
              AI-powered
            </span>{" "}
            in minutes
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed"
          >
            A simple five-step flow takes your university from scattered documents to a living AI knowledge base.
          </motion.p>
        </div>
      </section>

      {/* ── Steps ── */}
      <Section className="py-16 px-6">
        <div className="max-w-5xl mx-auto space-y-6">
          {STEPS.map((step, idx) => {
            const Icon = step.icon;
            const isEven = idx % 2 === 1;
            return (
              <motion.div
                key={step.step}
                variants={fadeUp}
                className={`group flex flex-col ${isEven ? "lg:flex-row-reverse" : "lg:flex-row"} gap-8 bg-[#0f0f1a] border border-white/5 rounded-3xl p-8 hover:border-white/10 transition-all duration-300`}
              >
                {/* Step number + icon */}
                <div className="flex flex-col items-center gap-4 lg:w-44 shrink-0">
                  <div className={`h-16 w-16 rounded-2xl ${step.bg} border ${step.border} flex items-center justify-center group-hover:scale-105 transition-transform duration-200`}>
                    <Icon className={`h-7 w-7 ${step.color}`} />
                  </div>
                  <span className={`text-5xl font-black ${step.color} opacity-25 select-none`}>{step.step}</span>
                </div>

                {/* Content */}
                <div className="flex-1">
                  <h3 className="text-xl font-bold text-white mb-2">{step.title}</h3>
                  <p className="text-gray-400 text-sm leading-relaxed mb-5">{step.description}</p>
                  <ul className="grid sm:grid-cols-2 gap-2">
                    {step.details.map((d) => (
                      <li key={d} className="flex items-start gap-2 text-xs text-gray-400">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        {d}
                      </li>
                    ))}
                  </ul>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Section>

      {/* ── Connector between steps visual ── */}
      <Section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <Tag><Zap className="h-3 w-3" /> Tech Stack</Tag>
            <h2 className="mt-4 text-3xl font-extrabold">Built on modern, proven technology</h2>
            <p className="mt-3 text-gray-400 text-sm max-w-lg mx-auto">
              Every layer of CampusGPT is chosen for performance, reliability, and developer experience.
            </p>
          </motion.div>
          <motion.div variants={stagger} className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {TECH_STACK.map((t) => (
              <motion.div
                key={t.label}
                variants={fadeUp}
                className="text-center p-4 bg-[#0f0f1a] border border-white/5 rounded-2xl hover:border-indigo-500/20 hover:shadow-lg hover:shadow-indigo-500/5 transition-all duration-200"
              >
                <p className="font-bold text-xs text-white mb-1">{t.label}</p>
                <p className="text-[10px] text-gray-500">{t.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ── CTA ── */}
      <Section className="py-24 px-6">
        <motion.div
          variants={fadeUp}
          className="relative max-w-3xl mx-auto rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-transparent p-14 text-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.12)_0%,transparent_70%)]" />
          <div className="relative z-10">
            <GraduationCap className="h-10 w-10 text-indigo-400 mx-auto mb-5" />
            <h2 className="text-3xl font-extrabold tracking-tight mb-3">See it in action</h2>
            <p className="text-gray-400 mb-8 text-sm leading-relaxed max-w-md mx-auto">
              Create a free account and experience the full platform within minutes. No credit card required.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="group flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl font-semibold shadow-2xl shadow-indigo-600/30 transition-all duration-200"
              >
                Get Started Free <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link
                to="/features"
                className="flex items-center justify-center gap-1.5 px-8 py-4 bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl font-medium transition text-sm text-gray-300"
              >
                Explore Features <ChevronRight className="h-4 w-4" />
              </Link>
            </div>
          </div>
        </motion.div>
      </Section>
    </PublicLayout>
  );
}

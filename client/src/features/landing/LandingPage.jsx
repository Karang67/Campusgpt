import React, { useState, useEffect, useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView, AnimatePresence } from "framer-motion";
import {
  Brain, BookOpen, FileText, Users, BarChart3, Shield,
  Mic, Search, Zap, Star, ChevronDown, ArrowRight,
  GraduationCap, MessageSquare, Upload, CheckCircle, Play,
  Globe, Lock, Cpu, Database, X
} from "lucide-react";

// ─── Animation variants ────────────────────────────────────────────────────────
const fadeUp = {
  hidden: { opacity: 0, y: 32 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};
const fadeIn = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { duration: 0.5 } },
};
const staggerContainer = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.1 } },
};

// ─── Section wrapper with inView trigger ──────────────────────────────────────
function Section({ children, className = "" }) {
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });
  return (
    <motion.section
      ref={ref}
      initial="hidden"
      animate={isInView ? "visible" : "hidden"}
      className={className}
    >
      {children}
    </motion.section>
  );
}

// ─── Floating gradient orbs ───────────────────────────────────────────────────
function Orbs() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden">
      <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[600px] w-[600px] rounded-full bg-indigo-600/10 blur-[120px] animate-pulse-slow" />
      <div className="absolute top-1/3 -right-32 h-[400px] w-[400px] rounded-full bg-purple-600/10 blur-[100px] animate-pulse-slow" style={{ animationDelay: "3s" }} />
      <div className="absolute bottom-1/4 -left-32 h-[350px] w-[350px] rounded-full bg-violet-600/8 blur-[100px] animate-pulse-slow" style={{ animationDelay: "6s" }} />
    </div>
  );
}

// ─── Animated counter ─────────────────────────────────────────────────────────
function Counter({ target, suffix = "", label }) {
  const [count, setCount] = useState(0);
  const ref = useRef(null);
  const isInView = useInView(ref, { once: true });
  useEffect(() => {
    if (!isInView) return;
    const duration = 1500;
    const steps = 60;
    const increment = target / steps;
    let current = 0;
    const timer = setInterval(() => {
      current += increment;
      if (current >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(current));
    }, duration / steps);
    return () => clearInterval(timer);
  }, [isInView, target]);
  return (
    <div ref={ref} className="text-center">
      <div className="text-4xl font-extrabold bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
        {count.toLocaleString()}{suffix}
      </div>
      <div className="text-sm text-gray-400 mt-1">{label}</div>
    </div>
  );
}

// ─── FAQ Item ─────────────────────────────────────────────────────────────────
function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-white/5 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-6 py-5 text-left text-sm font-semibold text-white hover:bg-white/3 transition"
      >
        {q}
        <motion.div animate={{ rotate: open ? 180 : 0 }} transition={{ duration: 0.2 }}>
          <ChevronDown className="h-4 w-4 text-gray-400" />
        </motion.div>
      </button>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.25 }}
            className="overflow-hidden"
          >
            <p className="px-6 pb-5 text-sm text-gray-400 leading-relaxed">{a}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

// ─── Main Landing Page ────────────────────────────────────────────────────────
export default function LandingPage() {
  const [videoOpen, setVideoOpen] = useState(false);

  const features = [
    { icon: Brain, color: "indigo", title: "RAG-Powered AI Chat", desc: "Ask anything about syllabi, exam schedules, guidelines, or notices. Get instant, cited answers from your university's actual documents." },
    { icon: FileText, color: "purple", title: "Smart Document Management", desc: "Upload, organize, and search PDFs, presentations, and notes. AI automatically extracts and indexes content for instant retrieval." },
    { icon: BarChart3, color: "pink", title: "Attendance Advisor", desc: "Track attendance across subjects, get AI predictions on risk, and calculate exactly how many classes you can miss safely." },
    { icon: BookOpen, color: "emerald", title: "AI Study Planner", desc: "Input your syllabus and exam dates. Get a personalized, day-by-day study calendar optimized for maximum retention." },
    { icon: GraduationCap, color: "amber", title: "Placement Assistant", desc: "Upload your resume for ATS scoring, skill gap analysis, and personalized interview prep with mock coding questions." },
    { icon: Mic, color: "cyan", title: "Voice Assistant", desc: "Speak your questions out loud. CampusGPT transcribes via Whisper, answers with RAG, and reads back in natural voice." },
    { icon: Users, color: "violet", title: "Multi-Role Dashboards", desc: "Tailored interfaces for Students, Faculty, HODs, Admins, and Super Admins — each seeing exactly what they need." },
    { icon: Shield, color: "red", title: "Enterprise Security", desc: "RBAC, JWT rotation, account lock, audit logs, rate limiting, and Helmet.js — built for production from day one." },
  ];

  const steps = [
    { n: "01", title: "Admin Uploads Documents", desc: "Faculty or HOD uploads syllabi, notices, timetables, and course notes. They're auto-processed and indexed.", icon: Upload },
    { n: "02", title: "AI Processes & Embeds", desc: "CampusGPT extracts text, chunks it intelligently, generates embeddings, and stores in ChromaDB vector store.", icon: Cpu },
    { n: "03", title: "Students Ask Questions", desc: "Students ask questions in natural language. The RAG engine retrieves the most relevant chunks from real documents.", icon: MessageSquare },
    { n: "04", title: "GPT-4o Answers with Citations", desc: "GPT-4o synthesizes a precise answer grounded in retrieved context, with page-level citations shown transparently.", icon: CheckCircle },
  ];

  const roles = [
    { role: "Student", color: "indigo", perks: ["AI Chat with RAG", "Attendance Calculator", "Study Planner", "Placement Prep", "Document Library", "Voice Input"] },
    { role: "Faculty", color: "purple", perks: ["Upload & Manage Docs", "AI Notes Generator", "Question Paper Builder", "Student Analytics", "Announcement System", "Attendance Reports"] },
    { role: "Admin", color: "pink", perks: ["User Management", "Department CRUD", "Document Approvals", "Audit Logs", "System Analytics", "Announcement Broadcast"] },
    { role: "Super Admin", color: "amber", perks: ["Feature Flag Control", "API Key Manager", "Theme Builder", "Role & Permission Builder", "System Health Monitor", "White-label Branding"] },
  ];

  const faqs = [
    { q: "Does CampusGPT need internet access to answer questions?", a: "CampusGPT uses OpenAI's API for language understanding, but all your university documents are stored and retrieved from your own database and vector store. No student data is sent to OpenAI beyond the query and relevant context chunks." },
    { q: "Can students ask about anything, or only uploaded documents?", a: "CampusGPT is grounded in your university's uploaded documents by default. It can also answer general academic questions using GPT-4o's base knowledge, and you can configure the system prompt per department." },
    { q: "Is this suitable for large universities with thousands of students?", a: "Yes. The architecture uses MongoDB Atlas, Redis caching, ChromaDB vector store, and Socket.io — all horizontally scalable. Docker Compose and Nginx reverse proxy are included for multi-instance deployment." },
    { q: "What file types can be uploaded?", a: "PDF, DOCX, PPTX, TXT, and image files (JPG, PNG — OCR processed via Tesseract). All files are stored securely in Cloudinary with role-based visibility controls." },
    { q: "Can we customize the branding for our university?", a: "Absolutely. The Super Admin panel includes a Theme Builder with custom colors, fonts, and logo. The landing page and dashboards can be white-labeled to your university's brand identity." },
    { q: "Is the codebase open source?", a: "CampusGPT is a production-ready, full-stack JavaScript codebase (React + Node.js). You own and control all your data. There is no vendor lock-in for the core platform." },
  ];

  const colorMap = {
    indigo: "from-indigo-500/20 to-indigo-500/5 border-indigo-500/20 text-indigo-400",
    purple: "from-purple-500/20 to-purple-500/5 border-purple-500/20 text-purple-400",
    pink: "from-pink-500/20 to-pink-500/5 border-pink-500/20 text-pink-400",
    emerald: "from-emerald-500/20 to-emerald-500/5 border-emerald-500/20 text-emerald-400",
    amber: "from-amber-500/20 to-amber-500/5 border-amber-500/20 text-amber-400",
    cyan: "from-cyan-500/20 to-cyan-500/5 border-cyan-500/20 text-cyan-400",
    violet: "from-violet-500/20 to-violet-500/5 border-violet-500/20 text-violet-400",
    red: "from-red-500/20 to-red-500/5 border-red-500/20 text-red-400",
  };

  const roleColorMap = {
    indigo: "border-indigo-500/30 bg-indigo-500/5",
    purple: "border-purple-500/30 bg-purple-500/5",
    pink: "border-pink-500/30 bg-pink-500/5",
    amber: "border-amber-500/30 bg-amber-500/5",
  };

  return (
    <div className="min-h-screen bg-[#07070f] text-white font-sans overflow-x-hidden">

      {/* ─── Navbar ─────────────────────────────────────────────── */}
      <motion.header
        initial={{ y: -60, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.5, ease: "easeOut" }}
        className="sticky top-0 z-50 px-6 py-4 flex justify-between items-center border-b border-white/5 backdrop-blur-xl bg-[#07070f]/80"
      >
        <Link to="/" className="flex items-center gap-2.5">
          <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
            <GraduationCap className="h-4.5 w-4.5 text-white" />
          </div>
          <span className="text-lg font-bold tracking-tight bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">
            CampusGPT
          </span>
        </Link>

        <nav className="hidden md:flex items-center gap-6 text-sm text-gray-400">
          <Link to="/features" className="hover:text-white transition">Features</Link>
          <Link to="/how-it-works" className="hover:text-white transition">How It Works</Link>
          <Link to="/roles" className="hover:text-white transition">Roles</Link>
          <Link to="/pricing" className="hover:text-white transition">Pricing</Link>
          <Link to="/faq" className="hover:text-white transition">FAQ</Link>
        </nav>

        <div className="flex items-center gap-3">
          <Link to="/login" className="hidden sm:block px-4 py-2 text-sm text-gray-300 hover:text-white transition">
            Sign In
          </Link>
          <Link
            to="/register"
            className="px-4 py-2 text-sm font-semibold bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl shadow-lg shadow-indigo-600/20 transition-all duration-200"
          >
            Get Started
          </Link>
        </div>
      </motion.header>

      {/* ─── Hero ───────────────────────────────────────────────── */}
      <section className="relative min-h-[92vh] flex flex-col items-center justify-center text-center px-4 pt-16 pb-24 overflow-hidden">
        <Orbs />

        {/* Grid pattern overlay */}
        <div
          className="pointer-events-none absolute inset-0 opacity-[0.03]"
          style={{ backgroundImage: "linear-gradient(rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.5) 1px, transparent 1px)", backgroundSize: "60px 60px" }}
        />

        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="relative z-10 max-w-5xl mx-auto">
          <motion.div variants={fadeUp}>
            <span className="inline-flex items-center gap-2 px-4 py-1.5 text-xs font-semibold bg-indigo-500/10 text-indigo-400 rounded-full border border-indigo-500/20 mb-8">
              <Zap className="h-3.5 w-3.5" />
              AI-Powered University Knowledge Platform
            </span>
          </motion.div>

          <motion.h1
            variants={fadeUp}
            className="text-5xl sm:text-6xl md:text-7xl font-extrabold tracking-tight leading-[1.08] mb-8"
          >
            <span className="bg-gradient-to-b from-white via-white to-gray-400 bg-clip-text text-transparent">
              Your University,
            </span>
            <br />
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              Supercharged by AI
            </span>
          </motion.h1>

          <motion.p
            variants={fadeUp}
            className="text-lg md:text-xl text-gray-400 max-w-2xl mx-auto leading-relaxed mb-12"
          >
            CampusGPT transforms your university's documents, syllabi, and notices into an
            intelligent knowledge assistant — answering questions instantly with cited sources,
            for every role from Student to Super Admin.
          </motion.p>

          <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            <Link
              to="/register"
              className="group flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl font-semibold text-base shadow-2xl shadow-indigo-600/30 transition-all duration-200"
            >
              Start Free Today
              <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <button
              onClick={() => setVideoOpen(true)}
              className="flex items-center gap-2 px-8 py-4 bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl font-medium text-base transition"
            >
              <Play className="h-4 w-4 text-indigo-400" />
              See How It Works
            </button>
          </motion.div>

          {/* Trust badges */}
          <motion.div variants={fadeUp} className="mt-16 flex flex-wrap justify-center gap-6 text-xs text-gray-500">
            {["GPT-4o Powered", "RAG with Citations", "Role-Based Access", "Enterprise Security", "Docker Ready"].map((badge) => (
              <span key={badge} className="flex items-center gap-1.5">
                <CheckCircle className="h-3.5 w-3.5 text-emerald-500" />
                {badge}
              </span>
            ))}
          </motion.div>
        </motion.div>

        {/* Hero UI preview card */}
        <motion.div
          initial={{ opacity: 0, y: 60, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ delay: 0.4, duration: 0.8, ease: [0.22, 1, 0.36, 1] }}
          className="relative z-10 mt-20 mx-4 max-w-4xl w-full"
        >
          <div className="bg-[#0f0f1a] border border-white/8 rounded-3xl p-1 shadow-2xl shadow-black/60">
            {/* Browser chrome */}
            <div className="flex items-center gap-2 px-4 py-3 border-b border-white/5">
              <div className="h-2.5 w-2.5 rounded-full bg-red-500/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-yellow-500/60" />
              <div className="h-2.5 w-2.5 rounded-full bg-emerald-500/60" />
              <div className="flex-1 mx-4 bg-white/5 rounded-md px-3 py-1 text-xs text-gray-500">campusgpt.app/chat</div>
            </div>
            {/* Chat preview */}
            <div className="p-6 space-y-4">
              <div className="flex gap-3 max-w-md">
                <div className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4 text-indigo-400" />
                </div>
                <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none p-3 text-sm text-gray-300 leading-relaxed">
                  Hello! I'm CampusGPT. I have access to your department's syllabi, timetables, and exam guidelines. What would you like to know?
                </div>
              </div>
              <div className="flex gap-3 max-w-md ml-auto flex-row-reverse">
                <div className="h-8 w-8 rounded-lg bg-indigo-600/20 border border-indigo-500/20 flex items-center justify-center shrink-0">
                  <Users className="h-4 w-4 text-indigo-400" />
                </div>
                <div className="bg-indigo-600/10 border border-indigo-500/20 rounded-2xl rounded-tr-none p-3 text-sm text-indigo-200">
                  What is the minimum attendance required for MCA Semester 3 to appear in exams?
                </div>
              </div>
              <div className="flex gap-3 max-w-2xl">
                <div className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4 text-indigo-400" />
                </div>
                <div className="space-y-2">
                  <div className="bg-white/5 border border-white/5 rounded-2xl rounded-tl-none p-3 text-sm text-gray-300 leading-relaxed">
                    According to the Academic Regulations, students must maintain a <span className="text-indigo-300 font-semibold">minimum of 75% attendance</span> in each subject to be eligible to appear in the semester examinations. Condonation up to 65% may be granted by the HOD on medical grounds.
                  </div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] text-gray-500">Source:</span>
                    <span className="text-[10px] px-2 py-0.5 bg-white/5 border border-white/10 text-gray-400 rounded-md">Academic_Regulations_2024.pdf (pg. 12)</span>
                  </div>
                </div>
              </div>
              {/* Typing indicator */}
              <div className="flex gap-3">
                <div className="h-8 w-8 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center shrink-0">
                  <Brain className="h-4 w-4 text-indigo-400" />
                </div>
                <div className="bg-white/5 border border-white/5 p-3 rounded-2xl rounded-tl-none flex items-center gap-1.5">
                  <span className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                  <span className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                  <span className="h-2 w-2 bg-indigo-500 rounded-full animate-bounce" style={{ animationDelay: "300ms" }} />
                </div>
              </div>
            </div>
          </div>

          {/* Glow under card */}
          <div className="absolute -bottom-12 left-1/2 -translate-x-1/2 h-32 w-2/3 bg-indigo-600/10 blur-3xl rounded-full" />
        </motion.div>
      </section>

      {/* ─── Stats ──────────────────────────────────────────────── */}
      <Section className="py-16 border-y border-white/5 bg-[#0a0a15]">
        <motion.div variants={staggerContainer} className="max-w-5xl mx-auto px-6 grid grid-cols-2 md:grid-cols-4 gap-8">
          <Counter target={50000} suffix="+" label="Student Queries Handled" />
          <Counter target={500} suffix="+" label="Documents Indexed" />
          <Counter target={99} suffix="%" label="Answer Accuracy" />
          <Counter target={5} suffix=" Roles" label="Fully Supported" />
        </motion.div>
      </Section>

      {/* ─── Features ───────────────────────────────────────────── */}
      <Section id="features" className="py-24 px-6 max-w-7xl mx-auto">
        <motion.div variants={fadeUp} className="text-center mb-16">
          <span className="text-xs font-semibold text-indigo-400 uppercase tracking-widest">Features</span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-3 mb-4">
            Everything your campus needs
          </h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            From RAG-powered AI chat to voice assistants — built specifically for the academic ecosystem.
          </p>
        </motion.div>

        <motion.div variants={staggerContainer} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {features.map((f) => {
            const Icon = f.icon;
            const cls = colorMap[f.color];
            return (
              <motion.div
                key={f.title}
                variants={fadeUp}
                className="group relative p-6 rounded-2xl border border-white/5 bg-white/[0.02] hover:border-white/10 hover:bg-white/[0.04] transition-all duration-300 cursor-default"
              >
                <div className={`h-12 w-12 rounded-xl bg-gradient-to-br ${cls} border flex items-center justify-center mb-5 group-hover:scale-105 transition-transform`}>
                  <Icon className="h-5.5 w-5.5" />
                </div>
                <h3 className="font-bold text-sm mb-2">{f.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{f.desc}</p>
              </motion.div>
            );
          })}
        </motion.div>
      </Section>

      {/* ─── How It Works ───────────────────────────────────────── */}
      <Section id="how-it-works" className="py-24 bg-[#0a0a15]">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-xs font-semibold text-purple-400 uppercase tracking-widest">Under the Hood</span>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-3 mb-4">How CampusGPT works</h2>
            <p className="text-gray-400 max-w-xl mx-auto">
              A production-grade RAG pipeline — from document upload to AI answer with citations.
            </p>
          </motion.div>

          <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, i) => {
              const Icon = step.icon;
              return (
                <motion.div key={step.n} variants={fadeUp} className="relative">
                  {i < steps.length - 1 && (
                    <div className="hidden lg:block absolute top-6 left-full w-full h-px bg-gradient-to-r from-white/10 to-transparent z-10" />
                  )}
                  <div className="p-6 rounded-2xl border border-white/5 bg-white/[0.02] h-full">
                    <div className="flex items-center gap-3 mb-4">
                      <span className="text-3xl font-black text-white/10 font-mono">{step.n}</span>
                      <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                        <Icon className="h-5 w-5 text-indigo-400" />
                      </div>
                    </div>
                    <h3 className="font-bold text-sm mb-2">{step.title}</h3>
                    <p className="text-xs text-gray-400 leading-relaxed">{step.desc}</p>
                  </div>
                </motion.div>
              );
            })}
          </motion.div>

          {/* Tech stack badges */}
          <motion.div variants={fadeUp} className="mt-12 flex flex-wrap justify-center gap-3">
            {["GPT-4o", "LangChain", "ChromaDB", "OpenAI Embeddings", "Socket.io", "React + Vite", "Node.js + Express", "MongoDB Atlas", "Redis", "Cloudinary"].map((tech) => (
              <span key={tech} className="px-3 py-1.5 text-xs font-medium bg-white/5 border border-white/10 rounded-full text-gray-300">
                {tech}
              </span>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ─── Role cards ─────────────────────────────────────────── */}
      <Section id="roles" className="py-24 px-6 max-w-7xl mx-auto">
        <motion.div variants={fadeUp} className="text-center mb-16">
          <span className="text-xs font-semibold text-pink-400 uppercase tracking-widest">Roles</span>
          <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-3 mb-4">Built for every campus role</h2>
          <p className="text-gray-400 max-w-xl mx-auto">
            One platform, five tailored experiences — no one gets the same interface.
          </p>
        </motion.div>

        <motion.div variants={staggerContainer} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {roles.map((r) => (
            <motion.div
              key={r.role}
              variants={fadeUp}
              className={`p-6 rounded-2xl border ${roleColorMap[r.color]} transition-all duration-300 hover:scale-[1.02]`}
            >
              <div className="text-lg font-bold mb-4 flex items-center gap-2">
                <GraduationCap className="h-5 w-5 text-gray-400" />
                {r.role}
              </div>
              <ul className="space-y-2">
                {r.perks.map((p) => (
                  <li key={p} className="flex items-center gap-2 text-xs text-gray-400">
                    <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0" />
                    {p}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* ─── Pricing ────────────────────────────────────────────── */}
      <Section id="pricing" className="py-24 bg-[#0a0a15]">
        <div className="max-w-5xl mx-auto px-6">
          <motion.div variants={fadeUp} className="text-center mb-16">
            <span className="text-xs font-semibold text-amber-400 uppercase tracking-widest">Pricing</span>
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mt-3 mb-4">Simple, transparent pricing</h2>
            <p className="text-gray-400 max-w-xl mx-auto">No per-seat nonsense. Pay per university deployment.</p>
          </motion.div>

          <motion.div variants={staggerContainer} className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { name: "Starter", price: "Free", desc: "Self-hosted, up to 100 students", features: ["AI Chat (limited)", "5GB document storage", "Basic dashboards", "Community support"], cta: "Deploy Free", highlight: false },
              { name: "University", price: "$299", period: "/month", desc: "Full platform for up to 5,000 students", features: ["Unlimited AI Chat + RAG", "50GB document storage", "All dashboards & roles", "Voice assistant", "Analytics & audit logs", "Priority email support"], cta: "Start Trial", highlight: true },
              { name: "Enterprise", price: "Custom", desc: "For large universities & consortiums", features: ["Unlimited students & storage", "Custom model fine-tuning", "White-label & custom domain", "SLA & dedicated support", "Custom integrations (ERP, LMS)", "On-premise deployment option"], cta: "Contact Us", highlight: false },
            ].map((plan) => (
              <motion.div
                key={plan.name}
                variants={fadeUp}
                className={`relative p-7 rounded-2xl border transition-all duration-300 ${
                  plan.highlight
                    ? "border-indigo-500/40 bg-indigo-500/5 scale-105 shadow-2xl shadow-indigo-500/10"
                    : "border-white/5 bg-white/[0.02] hover:border-white/10"
                }`}
              >
                {plan.highlight && (
                  <div className="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-1 bg-indigo-600 text-white text-xs font-bold rounded-full">
                    Most Popular
                  </div>
                )}
                <div className="mb-6">
                  <p className="text-sm font-semibold text-gray-400 mb-1">{plan.name}</p>
                  <div className="flex items-end gap-1">
                    <span className="text-4xl font-black">{plan.price}</span>
                    {plan.period && <span className="text-gray-400 mb-1">{plan.period}</span>}
                  </div>
                  <p className="text-xs text-gray-500 mt-1">{plan.desc}</p>
                </div>
                <ul className="space-y-2.5 mb-8">
                  {plan.features.map((f) => (
                    <li key={f} className="flex items-center gap-2 text-sm text-gray-300">
                      <CheckCircle className="h-4 w-4 text-emerald-400 shrink-0" />
                      {f}
                    </li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition ${
                    plan.highlight
                      ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-600/20"
                      : "bg-white/5 hover:bg-white/10 border border-white/10"
                  }`}
                >
                  {plan.cta}
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* ─── FAQ ────────────────────────────────────────────────── */}
      <Section id="faq" className="py-24 px-6 max-w-3xl mx-auto">
        <motion.div variants={fadeUp} className="text-center mb-12">
          <span className="text-xs font-semibold text-cyan-400 uppercase tracking-widest">FAQ</span>
          <h2 className="text-4xl font-extrabold tracking-tight mt-3">Frequently Asked Questions</h2>
        </motion.div>
        <motion.div variants={staggerContainer} className="space-y-3">
          {faqs.map((faq) => (
            <motion.div key={faq.q} variants={fadeUp}>
              <FaqItem q={faq.q} a={faq.a} />
            </motion.div>
          ))}
        </motion.div>
      </Section>

      {/* ─── CTA ────────────────────────────────────────────────── */}
      <Section className="py-24 px-6">
        <motion.div
          variants={fadeUp}
          className="relative max-w-4xl mx-auto rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-transparent p-12 text-center overflow-hidden"
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.15)_0%,transparent_70%)]" />
          <div className="relative z-10">
            <h2 className="text-4xl md:text-5xl font-extrabold tracking-tight mb-4">
              Ready to transform your campus?
            </h2>
            <p className="text-gray-400 mb-8 max-w-xl mx-auto">
              Join thousands of students and faculty who get instant, AI-powered answers from their university's own documents.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="group flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl font-semibold shadow-2xl shadow-indigo-600/30 transition-all duration-200"
              >
                Get Started Free
                <ArrowRight className="h-4 w-4 group-hover:translate-x-1 transition-transform" />
              </Link>
              <Link
                to="/login"
                className="flex items-center justify-center px-8 py-4 bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl font-medium transition"
              >
                Sign In to Dashboard
              </Link>
            </div>
          </div>
        </motion.div>
      </Section>

      {/* ─── Footer ─────────────────────────────────────────────── */}
      <footer className="border-t border-white/5 py-12 px-6">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-10">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="h-8 w-8 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center">
                  <GraduationCap className="h-4.5 w-4.5 text-white" />
                </div>
                <span className="font-bold text-sm bg-gradient-to-r from-indigo-400 to-purple-400 bg-clip-text text-transparent">CampusGPT</span>
              </div>
              <p className="text-xs text-gray-500 leading-relaxed">AI-powered knowledge assistant for the modern university.</p>
            </div>
            {[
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
                  { label: "About", path: "#" },
                  { label: "Blog", path: "#" },
                  { label: "Careers", path: "#" },
                  { label: "Contact", path: "#" },
                ],
              },
              {
                heading: "Legal",
                links: [
                  { label: "Privacy Policy", path: "#" },
                  { label: "Terms of Service", path: "#" },
                  { label: "Cookie Policy", path: "#" },
                  { label: "Security", path: "#" },
                ],
              },
            ].map((col) => (
              <div key={col.heading}>
                <p className="text-xs font-semibold text-gray-300 uppercase tracking-widest mb-4">{col.heading}</p>
                <ul className="space-y-2.5">
                  {col.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.path} className="text-xs text-gray-500 hover:text-gray-300 transition">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
          <div className="pt-8 border-t border-white/5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-gray-600">
            <span>© 2026 CampusGPT. All rights reserved.</span>
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5"><Globe className="h-3 w-3" /> English</span>
              <span className="flex items-center gap-1.5"><Lock className="h-3 w-3" /> SOC 2 Compliant</span>
              <span className="flex items-center gap-1.5"><Shield className="h-3 w-3" /> GDPR Ready</span>
            </div>
          </div>
        </div>
      </footer>

      {/* ─── Video modal placeholder ─────────────────────────────── */}
      <AnimatePresence>
        {videoOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-[100] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4"
            onClick={() => setVideoOpen(false)}
          >
            <motion.div
              initial={{ scale: 0.9, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.9, opacity: 0 }}
              className="bg-[#0f0f1a] border border-white/10 rounded-3xl p-8 max-w-2xl w-full relative text-center"
              onClick={(e) => e.stopPropagation()}
            >
              <button onClick={() => setVideoOpen(false)} className="absolute top-4 right-4 p-2 text-gray-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
              <div className="h-48 flex flex-col items-center justify-center gap-4">
                <div className="h-16 w-16 rounded-2xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                  <Play className="h-8 w-8 text-indigo-400" />
                </div>
                <p className="text-gray-400 text-sm">Demo video coming soon. Try the live demo instead!</p>
                <Link to="/register" onClick={() => setVideoOpen(false)} className="px-6 py-2.5 bg-indigo-600 hover:bg-indigo-500 rounded-xl font-semibold text-sm transition">
                  Try Live Demo →
                </Link>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

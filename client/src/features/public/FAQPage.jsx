import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  HelpCircle, ChevronRight, ArrowRight, Zap,
  GraduationCap, Users, Shield, Brain, Search,
  MessageSquare, BookOpen, Star,
} from "lucide-react";
import PublicLayout from "../../components/layout/PublicLayout.jsx";

const fadeUp = {
  hidden: { opacity: 0, y: 28 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55, ease: [0.22, 1, 0.36, 1] } },
};
const stagger = { hidden: {}, visible: { transition: { staggerChildren: 0.08 } } };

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

const FAQ_CATEGORIES = [
  {
    id: "general",
    label: "General",
    icon: HelpCircle,
    faqs: [
      {
        q: "What is CampusGPT?",
        a: "CampusGPT is an AI-powered knowledge management platform built for universities. It lets faculty upload course materials and students query them using natural language AI, smart search, PDF chat, and more — all in one platform.",
      },
      {
        q: "Who is CampusGPT designed for?",
        a: "CampusGPT is designed for universities and educational institutions. It supports five roles: Students, Faculty, Head of Department (HOD), Admin, and Super Admin — each with a tailored dashboard and precise feature access.",
      },
      {
        q: "Do I need to install anything?",
        a: "No. CampusGPT is a fully web-based platform. Access it from any modern browser on desktop or mobile — no installations, plugins, or downloads required.",
      },
      {
        q: "What languages does the AI support?",
        a: "Currently CampusGPT's AI primarily supports English. Support for regional Indian languages (Hindi, Tamil, Telugu, etc.) is on our roadmap.",
      },
    ],
  },
  {
    id: "accounts",
    label: "Accounts & Access",
    icon: Users,
    faqs: [
      {
        q: "How do I create a Student account?",
        a: "Visit /register on CampusGPT and complete the sign-up form. Select your department and you'll be registered as a Student instantly. No invitation required.",
      },
      {
        q: "How do Faculty accounts work?",
        a: "Faculty accounts are created by the HOD from their department dashboard. The HOD fills in the faculty member's name, email, and temporary password. Faculty then log in and can change their password.",
      },
      {
        q: "How do HOD accounts get created?",
        a: "HOD accounts are created by Admin users from the admin dashboard. The Admin specifies the department, name, and credentials for the HOD.",
      },
      {
        q: "Can I change my role?",
        a: "Roles are assigned by administrators and cannot be self-changed. Contact your Admin or HOD if you believe your role assignment is incorrect.",
      },
      {
        q: "I forgot my password. How do I reset it?",
        a: "Click 'Forgot Password' on the login page, enter your email address, and you'll receive a reset link. The link is valid for 30 minutes.",
      },
    ],
  },
  {
    id: "documents",
    label: "Documents & Content",
    icon: BookOpen,
    faqs: [
      {
        q: "What types of files can be uploaded?",
        a: "Faculty can upload PDF, DOCX, TXT, and PPT files. PDFs are recommended for best AI indexing results. File size limit is 50MB per document.",
      },
      {
        q: "How long does document indexing take?",
        a: "After a document is uploaded and approved by the HOD, AI indexing typically completes within 1-2 minutes. Students will be able to search and chat with it shortly after.",
      },
      {
        q: "Do students see all uploaded documents?",
        a: "No. Documents have visibility settings. 'Public' documents are visible to all students; 'Department' documents are only visible to students in the matching department.",
      },
      {
        q: "Can documents be edited after upload?",
        a: "Currently, documents cannot be edited after upload. To update content, delete the old document and upload the revised version. HOD re-approval is required.",
      },
    ],
  },
  {
    id: "ai",
    label: "AI Features",
    icon: Brain,
    faqs: [
      {
        q: "How accurate is the AI Knowledge Chat?",
        a: "The AI answers are grounded in your university's actual uploaded documents, making them highly relevant and context-specific. Accuracy depends on document quality and completeness.",
      },
      {
        q: "What is PDF Chat?",
        a: "PDF Chat lets you upload any PDF and have a live conversation with it — ask questions, request summaries, generate study notes, or quiz yourself on the content. It's ideal for deep study sessions.",
      },
      {
        q: "Is the AI the same as ChatGPT?",
        a: "CampusGPT uses AI models tuned for academic retrieval and question-answering on university documents. It is not the same as ChatGPT but uses similar underlying language model technology.",
      },
      {
        q: "Can the AI generate exam questions?",
        a: "Yes! Faculty can use the AI to auto-generate MCQs, short-answer, and essay questions from any uploaded document. This is accessible from the Faculty dashboard AI tools.",
      },
      {
        q: "Is there a query limit?",
        a: "The free Starter plan allows 50 AI queries per day. Pro plan users get unlimited queries. Institution plan provides unlimited access for all users in the institution.",
      },
    ],
  },
  {
    id: "security",
    label: "Security & Privacy",
    icon: Shield,
    faqs: [
      {
        q: "Is my data secure?",
        a: "Yes. CampusGPT uses JWT authentication, bcrypt password hashing, HTTPS encryption in transit, and MongoDB Atlas with encryption at rest. All actions are audit-logged.",
      },
      {
        q: "Who can see our university's documents?",
        a: "Only authenticated users from your institution can access documents. Department-scoped visibility further restricts access within your institution. External users have zero access.",
      },
      {
        q: "Does CampusGPT train AI models on our data?",
        a: "No. Your university's documents are never used to train external AI models. Your data stays within your institutional environment and is only used to answer queries from your authenticated users.",
      },
      {
        q: "What happens to data if we cancel?",
        a: "Upon subscription cancellation you can export all your data. We retain data for 30 days after cancellation for recovery, after which it is permanently deleted.",
      },
    ],
  },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-white/5 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/2 transition group"
      >
        <span className="text-sm font-medium text-gray-200 pr-4 group-hover:text-white transition">{q}</span>
        <ChevronRight className={`h-4 w-4 text-gray-500 flex-shrink-0 transition-transform duration-200 ${open ? "rotate-90 text-indigo-400" : ""}`} />
      </button>
      {open && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
          transition={{ duration: 0.2 }}
          className="px-5 pb-5"
        >
          <p className="text-xs text-gray-400 leading-relaxed">{a}</p>
        </motion.div>
      )}
    </div>
  );
}

export default function FAQPage() {
  const [activeCategory, setActiveCategory] = useState("general");
  const activeData = FAQ_CATEGORIES.find((c) => c.id === activeCategory);

  return (
    <PublicLayout>
      {/* ── Hero ── */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-indigo-600/10 blur-[120px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Tag><HelpCircle className="h-3 w-3" /> FAQ</Tag>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
          >
            Got{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-cyan-400 to-teal-400 bg-clip-text text-transparent">
              questions?
            </span>{" "}
            We've got answers.
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 text-gray-400 text-lg max-w-xl mx-auto leading-relaxed"
          >
            Everything you need to know about CampusGPT. Can't find what you're looking for? Contact us directly.
          </motion.p>
        </div>
      </section>

      {/* ── Main FAQ ── */}
      <Section className="py-10 px-6 pb-24">
        <div className="max-w-5xl mx-auto flex flex-col lg:flex-row gap-8">
          {/* Sidebar categories */}
          <div className="lg:w-56 shrink-0">
            <p className="text-[10px] font-bold text-gray-500 uppercase tracking-widest mb-3 px-1">Categories</p>
            <nav className="space-y-1">
              {FAQ_CATEGORIES.map((cat) => {
                const CatIcon = cat.icon;
                const isActive = activeCategory === cat.id;
                return (
                  <button
                    key={cat.id}
                    onClick={() => setActiveCategory(cat.id)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-xl text-xs font-medium transition-all duration-150 text-left ${
                      isActive
                        ? "bg-indigo-600/20 border border-indigo-500/30 text-indigo-300"
                        : "text-gray-400 hover:text-white hover:bg-white/5"
                    }`}
                  >
                    <CatIcon className={`h-3.5 w-3.5 ${isActive ? "text-indigo-400" : "text-gray-600"}`} />
                    {cat.label}
                  </button>
                );
              })}
            </nav>

            {/* Quick links */}
            <div className="mt-8 p-4 bg-[#0f0f1a] border border-white/5 rounded-2xl">
              <p className="text-[10px] font-bold text-gray-400 uppercase tracking-widest mb-3">Quick Links</p>
              <ul className="space-y-2">
                {[
                  { label: "View All Features", to: "/features" },
                  { label: "See Pricing", to: "/pricing" },
                  { label: "Understand Roles", to: "/roles" },
                  { label: "Get Started", to: "/register" },
                ].map((l) => (
                  <li key={l.label}>
                    <Link to={l.to} className="flex items-center gap-1.5 text-xs text-gray-500 hover:text-indigo-400 transition">
                      <ChevronRight className="h-3 w-3" /> {l.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* FAQ content */}
          <div className="flex-1">
            <motion.div
              key={activeCategory}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.25 }}
            >
              <div className="flex items-center gap-2.5 mb-6">
                {activeData && (
                  <>
                    <div className="h-8 w-8 rounded-xl bg-indigo-500/10 border border-indigo-500/20 flex items-center justify-center">
                      <activeData.icon className="h-4 w-4 text-indigo-400" />
                    </div>
                    <h2 className="text-lg font-bold text-white">{activeData.label}</h2>
                    <span className="text-xs text-gray-500 bg-white/5 border border-white/8 px-2 py-0.5 rounded-full">
                      {activeData.faqs.length} questions
                    </span>
                  </>
                )}
              </div>

              <div className="space-y-3">
                {activeData?.faqs.map((item) => (
                  <FaqItem key={item.q} q={item.q} a={item.a} />
                ))}
              </div>
            </motion.div>
          </div>
        </div>
      </Section>

      {/* ── Still have questions? ── */}
      <Section className="py-20 px-6 border-t border-white/5">
        <div className="max-w-4xl mx-auto">
          <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-3 gap-5">
            {[
              {
                icon: MessageSquare,
                title: "Chat with AI",
                description: "Ask our onsite AI assistant any question about CampusGPT features and workflows.",
                cta: "Open AI Chat",
                to: "/chat",
                color: "text-indigo-400",
                bg: "bg-indigo-500/10",
                border: "border-indigo-500/20",
              },
              {
                icon: Star,
                title: "Explore Features",
                description: "Read the full feature breakdown to understand exactly what's available on each plan.",
                cta: "View Features",
                to: "/features",
                color: "text-purple-400",
                bg: "bg-purple-500/10",
                border: "border-purple-500/20",
              },
              {
                icon: GraduationCap,
                title: "Get Started",
                description: "Register as a student for free and explore the platform hands-on right now.",
                cta: "Create Account",
                to: "/register",
                color: "text-emerald-400",
                bg: "bg-emerald-500/10",
                border: "border-emerald-500/20",
              },
            ].map((card) => (
              <motion.div
                key={card.title}
                variants={fadeUp}
                className={`bg-[#0f0f1a] border ${card.border} rounded-2xl p-6 text-center flex flex-col items-center gap-4 hover:shadow-lg transition-all duration-200`}
              >
                <div className={`h-12 w-12 rounded-2xl ${card.bg} border ${card.border} flex items-center justify-center`}>
                  <card.icon className={`h-5.5 w-5.5 ${card.color}`} />
                </div>
                <div>
                  <h3 className="font-bold text-sm text-white mb-1">{card.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{card.description}</p>
                </div>
                <Link
                  to={card.to}
                  className={`flex items-center gap-1.5 text-xs font-semibold ${card.color} hover:underline`}
                >
                  {card.cta} <ArrowRight className="h-3.5 w-3.5" />
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>
    </PublicLayout>
  );
}

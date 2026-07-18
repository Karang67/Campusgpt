import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  Briefcase, ArrowRight, MapPin, Clock, Zap,
  Heart, Code2, Brain, Users, Star, ChevronRight,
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

const PERKS = [
  { icon: Zap, title: "Remote-First", description: "Work from anywhere in India. We have team members across 8 cities." },
  { icon: Brain, title: "Learning Budget", description: "₹50,000/year for courses, books, conferences, and certifications." },
  { icon: Heart, title: "Health Coverage", description: "Comprehensive health insurance for you and your family." },
  { icon: Code2, title: "Top-Tier Stack", description: "Work with React, Node.js, MongoDB, and cutting-edge AI tools." },
  { icon: Users, title: "Small Team, Big Impact", description: "Every person here directly shapes the product millions will use." },
  { icon: Star, title: "Equity Package", description: "All full-time employees receive meaningful equity in CampusGPT." },
];

const OPENINGS = [
  {
    id: 1, title: "Senior Full-Stack Engineer", dept: "Engineering", location: "Remote (India)",
    type: "Full-time", description: "Build core features of the CampusGPT platform using React, Node.js, and MongoDB. Own features end-to-end.",
    tags: ["React", "Node.js", "MongoDB", "TypeScript"],
  },
  {
    id: 2, title: "ML / NLP Engineer", dept: "AI Research", location: "Remote (India)",
    type: "Full-time", description: "Design and improve our AI pipeline for document retrieval, semantic search, and question-answering.",
    tags: ["Python", "LangChain", "RAG", "Vector DBs"],
  },
  {
    id: 3, title: "Product Designer (UI/UX)", dept: "Design", location: "Remote (India)",
    type: "Full-time", description: "Own the design of CampusGPT's web platform — from user research to polished high-fidelity prototypes.",
    tags: ["Figma", "Design Systems", "User Research"],
  },
  {
    id: 4, title: "University Partnerships Manager", dept: "Growth", location: "Bangalore / Remote",
    type: "Full-time", description: "Build relationships with universities and colleges across India to onboard them onto the institution plan.",
    tags: ["Sales", "Ed-Tech", "B2B", "Partnerships"],
  },
  {
    id: 5, title: "DevOps / Platform Engineer", dept: "Engineering", location: "Remote (India)",
    type: "Full-time", description: "Manage our cloud infrastructure on AWS, automate CI/CD pipelines, and ensure 99.9% uptime for all services.",
    tags: ["AWS", "Docker", "CI/CD", "Kubernetes"],
  },
];

function JobCard({ job }) {
  const [expanded, setExpanded] = useState(false);
  return (
    <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 hover:border-indigo-500/20 transition-all duration-200">
      <div className="flex items-start justify-between gap-4">
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 mb-3">
            <span className="text-[10px] font-bold text-indigo-400 bg-indigo-500/10 border border-indigo-500/20 px-2.5 py-1 rounded-full">{job.dept}</span>
            <span className="text-[10px] text-gray-500 bg-white/5 border border-white/8 px-2.5 py-1 rounded-full flex items-center gap-1"><MapPin className="h-2.5 w-2.5" />{job.location}</span>
            <span className="text-[10px] text-gray-500 bg-white/5 border border-white/8 px-2.5 py-1 rounded-full flex items-center gap-1"><Clock className="h-2.5 w-2.5" />{job.type}</span>
          </div>
          <h3 className="font-bold text-white text-base">{job.title}</h3>
          {expanded && <p className="text-xs text-gray-400 mt-2 leading-relaxed">{job.description}</p>}
          <div className="flex flex-wrap gap-1.5 mt-3">
            {job.tags.map((t) => (
              <span key={t} className="text-[10px] text-gray-500 bg-white/4 border border-white/8 px-2 py-0.5 rounded-full">#{t}</span>
            ))}
          </div>
        </div>
        <button
          onClick={() => setExpanded(!expanded)}
          className="flex-shrink-0 flex items-center gap-1.5 text-xs text-indigo-400 hover:text-indigo-300 font-medium transition"
        >
          {expanded ? "Less" : "Details"} <ChevronRight className={`h-3.5 w-3.5 transition-transform ${expanded ? "rotate-90" : ""}`} />
        </button>
      </div>
      {expanded && (
        <div className="mt-5 pt-4 border-t border-white/5 flex flex-col sm:flex-row gap-3">
          <a
            href={`mailto:careers@campusgpt.in?subject=Application: ${job.title}`}
            className="flex items-center justify-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-xs font-semibold transition-all duration-200"
          >
            Apply Now <ArrowRight className="h-3.5 w-3.5" />
          </a>
          <span className="text-xs text-gray-500 self-center">Email careers@campusgpt.in with your resume</span>
        </div>
      )}
    </div>
  );
}

export default function CareersPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-indigo-600/10 blur-[120px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Tag><Briefcase className="h-3 w-3" /> We're Hiring</Tag>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
          >
            Help us shape the{" "}
            <span className="bg-gradient-to-r from-amber-400 via-orange-400 to-rose-400 bg-clip-text text-transparent">
              future of learning
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed"
          >
            We're a small, ambitious team building AI-powered tools for universities. If you love learning, shipping fast, and making real impact — we'd love to meet you.
          </motion.p>
        </div>
      </section>

      {/* Perks */}
      <Section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <Tag><Heart className="h-3 w-3" /> Why CampusGPT</Tag>
            <h2 className="mt-4 text-3xl font-extrabold">What working here looks like</h2>
          </motion.div>
          <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {PERKS.map((p) => (
              <motion.div key={p.title} variants={fadeUp} className="flex gap-4 p-5 bg-[#0f0f1a] border border-white/5 rounded-2xl hover:border-white/10 transition">
                <div className="h-10 w-10 rounded-xl bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center flex-shrink-0">
                  <p.icon className="h-4.5 w-4.5 text-indigo-400" />
                </div>
                <div>
                  <h3 className="font-semibold text-sm text-white mb-1">{p.title}</h3>
                  <p className="text-xs text-gray-400 leading-relaxed">{p.description}</p>
                </div>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* Open Roles */}
      <Section className="py-16 px-6 pb-24">
        <div className="max-w-4xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <Tag><Briefcase className="h-3 w-3" /> Open Roles</Tag>
            <h2 className="mt-4 text-3xl font-extrabold">Current openings</h2>
            <p className="mt-3 text-gray-400 text-sm">{OPENINGS.length} positions available · Remote-first</p>
          </motion.div>
          <motion.div variants={stagger} className="space-y-4">
            {OPENINGS.map((job) => (
              <motion.div key={job.id} variants={fadeUp}>
                <JobCard job={job} />
              </motion.div>
            ))}
          </motion.div>

          <motion.div variants={fadeUp} className="mt-10 text-center p-8 bg-[#0f0f1a] border border-white/5 rounded-2xl">
            <p className="text-sm font-semibold text-white mb-2">Don't see a fit?</p>
            <p className="text-xs text-gray-400 mb-4">Send us your portfolio or resume anyway. We're always looking for exceptional people.</p>
            <a href="mailto:careers@campusgpt.in" className="inline-flex items-center gap-2 text-xs text-indigo-400 hover:text-indigo-300 font-semibold transition">
              careers@campusgpt.in <ArrowRight className="h-3.5 w-3.5" />
            </a>
          </motion.div>
        </div>
      </Section>
    </PublicLayout>
  );
}

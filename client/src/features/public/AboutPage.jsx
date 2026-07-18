import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  GraduationCap, Heart, Zap, Globe, Users, Brain,
  Target, ArrowRight, Sparkles, BookOpen, Shield,
  TrendingUp, Star, Building2,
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

const VALUES = [
  { icon: Brain, title: "AI-First", description: "We believe every student deserves access to intelligent tools that adapt to how they learn.", color: "text-indigo-400", bg: "bg-indigo-500/10" },
  { icon: Heart, title: "Student-Centered", description: "Every feature is designed with the student experience as the north star.", color: "text-rose-400", bg: "bg-rose-500/10" },
  { icon: Globe, title: "Open & Inclusive", description: "Education should be accessible to everyone regardless of institution size or resources.", color: "text-emerald-400", bg: "bg-emerald-500/10" },
  { icon: Shield, title: "Trust & Security", description: "Your university's data stays yours. We never sell data or train on institutional content.", color: "text-blue-400", bg: "bg-blue-500/10" },
  { icon: Zap, title: "Speed of Thought", description: "Information shouldn't wait. We obsess over response times and instant retrieval.", color: "text-amber-400", bg: "bg-amber-500/10" },
  { icon: TrendingUp, title: "Continuous Growth", description: "We ship meaningful improvements every week, driven by feedback from real campus users.", color: "text-purple-400", bg: "bg-purple-500/10" },
];

const STATS = [
  { value: "50,000+", label: "Active Students", icon: GraduationCap },
  { value: "1,200+", label: "Faculty Members", icon: Users },
  { value: "80+", label: "Universities", icon: Building2 },
  { value: "5M+", label: "AI Queries Answered", icon: Brain },
];

const TEAM = [
  { name: "Arjun Mehta", role: "Co-Founder & CEO", bio: "Former IIT-B grad & ed-tech veteran passionate about making AI work for students.", initials: "AM", color: "from-indigo-500 to-purple-600" },
  { name: "Priya Sharma", role: "Co-Founder & CTO", bio: "Machine learning engineer with 8 years building search and NLP systems at scale.", initials: "PS", color: "from-emerald-500 to-teal-600" },
  { name: "Rahul Das", role: "Head of Product", bio: "Obsessed with delightful UX. Previously led product at two successful ed-tech startups.", initials: "RD", color: "from-amber-500 to-orange-600" },
  { name: "Sneha Pillai", role: "Head of Engineering", bio: "Full-stack architect who loves building high-performance systems for millions of users.", initials: "SP", color: "from-rose-500 to-pink-600" },
];

export default function AboutPage() {
  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-indigo-600/10 blur-[120px]" />
          <div className="absolute bottom-0 right-0 h-[300px] w-[400px] rounded-full bg-purple-600/8 blur-[100px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Tag><Heart className="h-3 w-3" /> Our Story</Tag>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
          >
            Built by students,{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              for students
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed"
          >
            CampusGPT was born out of frustration — finding the right syllabus PDF in a sea of WhatsApp messages shouldn't take 20 minutes. We built the platform we wished existed.
          </motion.p>
        </div>
      </section>

      {/* Mission */}
      <Section className="py-16 px-6">
        <div className="max-w-5xl mx-auto">
          <motion.div variants={fadeUp} className="relative rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-transparent p-10 md:p-16 overflow-hidden">
            <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_left,rgba(99,102,241,0.12)_0%,transparent_60%)]" />
            <div className="relative grid md:grid-cols-2 gap-10 items-center">
              <div>
                <Tag><Target className="h-3 w-3" /> Our Mission</Tag>
                <h2 className="mt-4 text-3xl font-extrabold leading-tight">
                  Democratize campus knowledge with AI
                </h2>
                <p className="mt-4 text-gray-400 text-sm leading-relaxed">
                  Every university generates thousands of documents — syllabi, circulars, timetables, lab manuals, question banks — that sit locked in email threads and shared drives. CampusGPT makes all of it instantly searchable, queryable, and interactive.
                </p>
                <p className="mt-3 text-gray-400 text-sm leading-relaxed">
                  Our mission is to give every student and faculty member access to the right information at the right moment — powered by AI that understands academic context.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4">
                {STATS.map((s) => (
                  <div key={s.label} className="text-center p-5 bg-white/3 border border-white/5 rounded-2xl">
                    <s.icon className="h-5 w-5 text-indigo-400 mx-auto mb-2" />
                    <p className="text-2xl font-black text-white">{s.value}</p>
                    <p className="text-xs text-gray-500 mt-0.5">{s.label}</p>
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        </div>
      </Section>

      {/* Values */}
      <Section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <Tag><Star className="h-3 w-3" /> Our Values</Tag>
            <h2 className="mt-4 text-3xl font-extrabold">What we believe in</h2>
          </motion.div>
          <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
            {VALUES.map((v) => (
              <motion.div key={v.title} variants={fadeUp} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 hover:border-white/10 transition">
                <div className={`h-10 w-10 rounded-xl ${v.bg} flex items-center justify-center mb-4`}>
                  <v.icon className={`h-5 w-5 ${v.color}`} />
                </div>
                <h3 className="font-bold text-sm text-white mb-2">{v.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed">{v.description}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* Team */}
      <Section className="py-16 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <Tag><Users className="h-3 w-3" /> The Team</Tag>
            <h2 className="mt-4 text-3xl font-extrabold">The people behind CampusGPT</h2>
            <p className="mt-3 text-gray-400 text-sm max-w-lg mx-auto">
              A small, passionate team of engineers, educators, and product designers.
            </p>
          </motion.div>
          <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {TEAM.map((t) => (
              <motion.div key={t.name} variants={fadeUp} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6 text-center hover:border-white/10 transition">
                <div className={`h-16 w-16 rounded-2xl bg-gradient-to-br ${t.color} flex items-center justify-center mx-auto mb-4 text-lg font-black text-white shadow-lg`}>
                  {t.initials}
                </div>
                <h3 className="font-bold text-sm text-white">{t.name}</h3>
                <p className="text-[10px] text-indigo-400 font-medium mt-0.5 mb-2">{t.role}</p>
                <p className="text-xs text-gray-500 leading-relaxed">{t.bio}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* CTA */}
      <Section className="py-24 px-6">
        <motion.div variants={fadeUp} className="relative max-w-3xl mx-auto rounded-3xl border border-indigo-500/20 bg-gradient-to-br from-indigo-600/10 via-purple-600/5 to-transparent p-14 text-center overflow-hidden">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(99,102,241,0.12)_0%,transparent_70%)]" />
          <div className="relative z-10">
            <Sparkles className="h-8 w-8 text-indigo-400 mx-auto mb-4" />
            <h2 className="text-3xl font-extrabold mb-3">Join us on the mission</h2>
            <p className="text-gray-400 mb-8 text-sm max-w-md mx-auto">
              Start using CampusGPT for free, or bring your university on board with an institution plan.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link to="/register" className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl font-semibold shadow-2xl shadow-indigo-600/30 transition-all duration-200">
                Get Started Free <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <Link to="/careers" className="inline-flex items-center justify-center gap-1.5 px-8 py-4 bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl font-medium transition text-sm text-gray-300">
                Join Our Team
              </Link>
            </div>
          </div>
        </motion.div>
      </Section>
    </PublicLayout>
  );
}

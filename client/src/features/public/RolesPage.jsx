import React, { useRef } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  GraduationCap, Users, BookOpen, Shield, Brain,
  CheckCircle, ArrowRight, ChevronRight, Zap,
  Star, BarChart3, Upload, Search, Bell, Clock,
  UserCheck, Settings, FileText,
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

const ROLES = [
  {
    id: "student",
    icon: GraduationCap,
    title: "Student",
    tagline: "Learn smarter, not harder",
    description:
      "Get instant AI answers from your university's actual documents. No more digging through WhatsApp groups or guessing what's in the syllabus.",
    color: "text-indigo-400",
    bg: "bg-indigo-500/10",
    border: "border-indigo-500/20",
    gradient: "from-indigo-600/15 via-indigo-600/5 to-transparent",
    capabilities: [
      { icon: Brain, text: "AI Chat with university knowledge base" },
      { icon: FileText, text: "PDF Chat — converse with any document" },
      { icon: Search, text: "Smart search across all approved materials" },
      { icon: Clock, text: "AI-generated personalized study plans" },
      { icon: Star, text: "Placement prep with company roadmaps" },
      { icon: Bell, text: "Real-time notifications for new uploads" },
    ],
    access: "Self-register at /register",
    cta: "Register as Student",
    ctaLink: "/register",
  },
  {
    id: "faculty",
    icon: BookOpen,
    title: "Faculty",
    tagline: "Share knowledge, amplify impact",
    description:
      "Upload your course materials and let AI make them accessible to every student in your department — 24/7, instantly searchable.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
    gradient: "from-emerald-600/15 via-emerald-600/5 to-transparent",
    capabilities: [
      { icon: Upload, text: "Upload notes, syllabi, lab manuals, circulars" },
      { icon: Brain, text: "AI-assisted question generation from your content" },
      { icon: BarChart3, text: "Document engagement analytics dashboard" },
      { icon: Bell, text: "Notifications for HOD approval status" },
      { icon: Search, text: "Search & reference other department materials" },
      { icon: FileText, text: "PDF Chat for interactive teaching prep" },
    ],
    access: "Invited by HOD from their dashboard",
    cta: "Learn More",
    ctaLink: "/how-it-works",
  },
  {
    id: "hod",
    icon: UserCheck,
    title: "Head of Department (HOD)",
    tagline: "Lead your department's knowledge",
    description:
      "Oversee all faculty content, approve or reject documents, add new faculty members, and get a bird's-eye view of your department's activity.",
    color: "text-purple-400",
    bg: "bg-purple-500/10",
    border: "border-purple-500/20",
    gradient: "from-purple-600/15 via-purple-600/5 to-transparent",
    capabilities: [
      { icon: CheckCircle, text: "Approve & reject faculty document uploads" },
      { icon: Users, text: "Add and manage faculty accounts" },
      { icon: BarChart3, text: "Department analytics and usage insights" },
      { icon: Bell, text: "Faculty activity notifications" },
      { icon: FileText, text: "Review pending documents queue" },
      { icon: Brain, text: "Full AI platform access" },
    ],
    access: "Invited by Admin from the admin dashboard",
    cta: "Learn More",
    ctaLink: "/how-it-works",
  },
  {
    id: "admin",
    icon: Settings,
    title: "Admin",
    tagline: "Manage your entire university",
    description:
      "Full user management across all roles. Create HOD accounts, manage departments, view audit logs, and monitor platform health.",
    color: "text-blue-400",
    bg: "bg-blue-500/10",
    border: "border-blue-500/20",
    gradient: "from-blue-600/15 via-blue-600/5 to-transparent",
    capabilities: [
      { icon: Users, text: "Create and manage HOD & Faculty accounts" },
      { icon: BarChart3, text: "Platform-wide analytics and insights" },
      { icon: Shield, text: "Audit logs for all user actions" },
      { icon: Bell, text: "System notifications and alerts" },
      { icon: FileText, text: "Document oversight across all departments" },
      { icon: CheckCircle, text: "User activation and deactivation" },
    ],
    access: "Created via admin setup script",
    cta: "Contact Us",
    ctaLink: "#",
  },
  {
    id: "superadmin",
    icon: Shield,
    title: "Super Admin",
    tagline: "Control the entire platform",
    description:
      "The highest access tier. Manage feature flags, API keys, system health monitoring, and all admin-level capabilities.",
    color: "text-rose-400",
    bg: "bg-rose-500/10",
    border: "border-rose-500/20",
    gradient: "from-rose-600/15 via-rose-600/5 to-transparent",
    capabilities: [
      { icon: Settings, text: "Feature flags to enable/disable modules" },
      { icon: Zap, text: "API manager for external integrations" },
      { icon: BarChart3, text: "Real-time system health monitoring" },
      { icon: Users, text: "Full user management across all roles" },
      { icon: Shield, text: "Complete audit log access" },
      { icon: CheckCircle, text: "All Admin capabilities included" },
    ],
    access: "Created via platform setup script",
    cta: "Contact Us",
    ctaLink: "#",
  },
];

const COMPARISON = [
  { feature: "AI Knowledge Chat", student: true, faculty: true, hod: true, admin: true, superadmin: true },
  { feature: "PDF Chat", student: true, faculty: true, hod: true, admin: false, superadmin: false },
  { feature: "Document Upload", student: false, faculty: true, hod: true, admin: false, superadmin: false },
  { feature: "Document Approval", student: false, faculty: false, hod: true, admin: false, superadmin: false },
  { feature: "Add Faculty Accounts", student: false, faculty: false, hod: true, admin: true, superadmin: true },
  { feature: "Add HOD Accounts", student: false, faculty: false, hod: false, admin: true, superadmin: true },
  { feature: "Analytics Dashboard", student: false, faculty: true, hod: true, admin: true, superadmin: true },
  { feature: "Audit Logs", student: false, faculty: false, hod: false, admin: true, superadmin: true },
  { feature: "Feature Flags", student: false, faculty: false, hod: false, admin: false, superadmin: true },
  { feature: "System Health Monitor", student: false, faculty: false, hod: false, admin: false, superadmin: true },
  { feature: "Study Planner", student: true, faculty: false, hod: false, admin: false, superadmin: false },
  { feature: "Placement Assistant", student: true, faculty: false, hod: false, admin: false, superadmin: false },
];

function Check({ val }) {
  return val ? (
    <CheckCircle className="h-4 w-4 text-emerald-400 mx-auto" />
  ) : (
    <span className="block h-4 w-4 mx-auto border border-white/10 rounded-full" />
  );
}

export default function RolesPage() {
  return (
    <PublicLayout>
      {/* ── Hero ── */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-purple-600/10 blur-[120px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.5 }}>
            <Tag><Users className="h-3 w-3" /> Roles & Access</Tag>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
          >
            The right tools for{" "}
            <span className="bg-gradient-to-r from-purple-400 via-pink-400 to-rose-400 bg-clip-text text-transparent">
              every role
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 text-gray-400 text-lg max-w-2xl mx-auto leading-relaxed"
          >
            CampusGPT has five distinct roles, each with a purpose-built dashboard and precisely scoped permissions.
          </motion.p>
        </div>
      </section>

      {/* ── Role Cards ── */}
      <Section className="py-16 px-6">
        <div className="max-w-6xl mx-auto space-y-8">
          {ROLES.map((role, idx) => {
            const Icon = role.icon;
            const isEven = idx % 2 === 1;
            return (
              <motion.div
                key={role.id}
                variants={fadeUp}
                className={`relative rounded-3xl border ${role.border} bg-gradient-to-br ${role.gradient} p-8 overflow-hidden`}
              >
                <div className="absolute inset-0 bg-[#0d0d1a]/60" />
                <div className={`relative flex flex-col ${isEven ? "lg:flex-row-reverse" : "lg:flex-row"} gap-10`}>
                  {/* Left/Right: Info */}
                  <div className="flex-1">
                    <div className="flex items-center gap-3 mb-4">
                      <div className={`h-12 w-12 rounded-2xl ${role.bg} border ${role.border} flex items-center justify-center`}>
                        <Icon className={`h-6 w-6 ${role.color}`} />
                      </div>
                      <div>
                        <p className={`text-[10px] font-bold uppercase tracking-widest ${role.color}`}>Role</p>
                        <h2 className="text-xl font-extrabold text-white">{role.title}</h2>
                      </div>
                    </div>
                    <p className={`text-sm font-semibold mb-2 ${role.color}`}>{role.tagline}</p>
                    <p className="text-gray-400 text-sm leading-relaxed mb-4">{role.description}</p>
                    <div className={`inline-flex items-center gap-1.5 text-[10px] text-gray-500 bg-white/5 border border-white/8 px-3 py-1.5 rounded-full`}>
                      <Shield className="h-3 w-3" /> {role.access}
                    </div>
                  </div>

                  {/* Right/Left: Capabilities */}
                  <div className="flex-1">
                    <p className="text-xs font-semibold text-gray-300 uppercase tracking-wider mb-4">What they can do</p>
                    <ul className="grid sm:grid-cols-2 gap-2.5">
                      {role.capabilities.map((cap) => {
                        const CIcon = cap.icon;
                        return (
                          <li key={cap.text} className="flex items-start gap-2 text-xs text-gray-300">
                            <div className={`h-5 w-5 rounded-lg ${role.bg} flex items-center justify-center flex-shrink-0 mt-0.5`}>
                              <CIcon className={`h-3 w-3 ${role.color}`} />
                            </div>
                            {cap.text}
                          </li>
                        );
                      })}
                    </ul>
                    {role.id === "student" && (
                      <Link
                        to={role.ctaLink}
                        className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl text-xs font-semibold shadow-lg shadow-indigo-600/20 transition-all duration-200 group"
                      >
                        {role.cta} <ArrowRight className="h-3.5 w-3.5 group-hover:translate-x-0.5 transition-transform" />
                      </Link>
                    )}
                  </div>
                </div>
              </motion.div>
            );
          })}
        </div>
      </Section>

      {/* ── Comparison Table ── */}
      <Section className="py-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-12">
            <Tag><CheckCircle className="h-3 w-3" /> Feature Access</Tag>
            <h2 className="mt-4 text-3xl font-extrabold">Role feature comparison</h2>
            <p className="mt-3 text-gray-400 text-sm max-w-lg mx-auto">
              A quick reference to see which features are available to each role.
            </p>
          </motion.div>
          <motion.div variants={fadeUp} className="overflow-x-auto rounded-2xl border border-white/5">
            <table className="w-full text-xs">
              <thead>
                <tr className="border-b border-white/5 bg-[#0f0f1a]">
                  <th className="text-left py-4 px-6 font-semibold text-gray-300 w-48">Feature</th>
                  {["Student", "Faculty", "HOD", "Admin", "Super Admin"].map((r) => (
                    <th key={r} className="py-4 px-4 font-semibold text-gray-300 text-center">{r}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {COMPARISON.map((row, i) => (
                  <tr
                    key={row.feature}
                    className={`border-b border-white/5 transition hover:bg-white/2 ${i % 2 === 0 ? "bg-[#0a0a14]" : "bg-transparent"}`}
                  >
                    <td className="py-3.5 px-6 text-gray-300 font-medium">{row.feature}</td>
                    <td className="py-3.5 px-4 text-center"><Check val={row.student} /></td>
                    <td className="py-3.5 px-4 text-center"><Check val={row.faculty} /></td>
                    <td className="py-3.5 px-4 text-center"><Check val={row.hod} /></td>
                    <td className="py-3.5 px-4 text-center"><Check val={row.admin} /></td>
                    <td className="py-3.5 px-4 text-center"><Check val={row.superadmin} /></td>
                  </tr>
                ))}
              </tbody>
            </table>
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
            <h2 className="text-3xl font-extrabold mb-3">Start with your role today</h2>
            <p className="text-gray-400 mb-8 text-sm max-w-md mx-auto leading-relaxed">
              Students can register instantly. Faculty and HOD accounts are created by administrators — contact your department to get access.
            </p>
            <Link
              to="/register"
              className="group inline-flex items-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl font-semibold shadow-2xl shadow-indigo-600/30 transition-all duration-200"
            >
              Register as Student <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
            </Link>
          </div>
        </motion.div>
      </Section>
    </PublicLayout>
  );
}

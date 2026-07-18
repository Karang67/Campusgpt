import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Shield, Lock, Eye, AlertTriangle, Server, Mail } from "lucide-react";
import PublicLayout from "../../components/layout/PublicLayout.jsx";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
function Section({ children, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return <motion.section ref={ref} initial="hidden" animate={inView ? "visible" : "hidden"} className={className}>{children}</motion.section>;
}

const SECURITY_SECTIONS = [
  {
    icon: Lock, title: "Authentication & Access Control", color: "text-indigo-400", bg: "bg-indigo-500/10",
    items: [
      "Passwords hashed with bcrypt (minimum 12 rounds) — never stored in plain text.",
      "JWT access tokens expire after 15 minutes; refresh tokens are HTTP-only cookies.",
      "Role-Based Access Control (RBAC) enforces feature boundaries at the API and UI level.",
      "Accounts are automatically locked after 5 failed login attempts.",
      "All sensitive routes require active authentication and authorisation checks.",
    ],
  },
  {
    icon: Eye, title: "Data Encryption", color: "text-purple-400", bg: "bg-purple-500/10",
    items: [
      "All data in transit is encrypted using TLS 1.3.",
      "Data at rest is encrypted using AES-256 via MongoDB Atlas.",
      "File uploads are stored in encrypted cloud storage with signed URL access.",
      "Sensitive configuration values are stored in environment variables — never in code.",
    ],
  },
  {
    icon: Server, title: "Infrastructure Security", color: "text-emerald-400", bg: "bg-emerald-500/10",
    items: [
      "Hosted on AWS with VPC isolation, security groups, and private subnets.",
      "MongoDB Atlas with network access restrictions — no public internet exposure.",
      "Rate limiting on all API endpoints to prevent brute force and DDoS attacks.",
      "Helmet.js applied on all HTTP responses with appropriate security headers.",
      "CORS restricted to approved domains only.",
    ],
  },
  {
    icon: Shield, title: "Application Security", color: "text-blue-400", bg: "bg-blue-500/10",
    items: [
      "Input validation and sanitisation on all API endpoints using Joi and express-validator.",
      "Protection against SQL injection, XSS, and CSRF attacks.",
      "File type validation and virus scanning on all user uploads.",
      "Dependency vulnerability scanning via npm audit in CI/CD pipeline.",
      "Regular security audits and penetration testing.",
    ],
  },
  {
    icon: AlertTriangle, title: "Incident Response", color: "text-amber-400", bg: "bg-amber-500/10",
    items: [
      "All security incidents are investigated within 1 hour of detection.",
      "Affected users are notified within 72 hours of a confirmed data breach.",
      "Full incident post-mortems are published internally and shared with affected institutions.",
      "We maintain a dedicated security@campusgpt.in for responsible disclosure.",
    ],
  },
  {
    icon: Mail, title: "Responsible Disclosure",
    color: "text-rose-400", bg: "bg-rose-500/10",
    items: [
      "We welcome responsible disclosure of security vulnerabilities.",
      "Please report any findings to security@campusgpt.in with full reproduction steps.",
      "We commit to acknowledging reports within 24 hours and providing a fix timeline within 7 days.",
      "Researchers acting in good faith will not face legal action.",
      "We offer public recognition (and may offer bounties) for critical vulnerability reports.",
    ],
  },
];

const CERTS = [
  { name: "SOC 2 Type II", status: "In Progress", desc: "Annual third-party audit of security controls" },
  { name: "ISO 27001", status: "Planned 2026", desc: "Information security management certification" },
  { name: "GDPR", status: "Compliant", desc: "EU data protection regulation adherence" },
  { name: "DPDP Act India", status: "Compliant", desc: "India Digital Personal Data Protection Act 2023" },
];

export default function SecurityPage() {
  return (
    <PublicLayout>
      <section className="relative py-24 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[400px] w-[600px] rounded-full bg-indigo-600/8 blur-[100px]" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-[0.15em] bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              <Shield className="h-3 w-3" /> Security
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-5 text-4xl md:text-5xl font-extrabold tracking-tight">
            Security at CampusGPT
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-4 text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
            We treat security as a first-class feature. Here's exactly how we protect your institution's data at every layer.
          </motion.p>
        </div>
      </section>

      {/* Compliance badges */}
      <Section className="py-10 px-6">
        <div className="max-w-4xl mx-auto">
          <motion.div variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.08 } } }} className="grid grid-cols-2 sm:grid-cols-4 gap-4">
            {CERTS.map((c) => (
              <motion.div key={c.name} variants={fadeUp} className="text-center p-4 bg-[#0f0f1a] border border-white/5 rounded-2xl">
                <Shield className="h-6 w-6 text-indigo-400 mx-auto mb-2" />
                <p className="font-bold text-xs text-white">{c.name}</p>
                <p className={`text-[10px] font-medium mt-0.5 ${c.status === "Compliant" ? "text-emerald-400" : "text-amber-400"}`}>{c.status}</p>
                <p className="text-[10px] text-gray-600 mt-1 leading-tight">{c.desc}</p>
              </motion.div>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* Security sections */}
      <Section className="py-10 px-6 pb-24">
        <div className="max-w-3xl mx-auto space-y-6">
          {SECURITY_SECTIONS.map((s) => (
            <motion.div key={s.title} variants={fadeUp} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-7">
              <div className="flex items-center gap-3 mb-4">
                <div className={`h-9 w-9 rounded-xl ${s.bg} flex items-center justify-center`}>
                  <s.icon className={`h-4.5 w-4.5 ${s.color}`} />
                </div>
                <h2 className="font-bold text-white text-base">{s.title}</h2>
              </div>
              <ul className="space-y-2.5">
                {s.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-400 leading-relaxed">
                    <span className={`h-1.5 w-1.5 rounded-full flex-shrink-0 mt-1.5 ${s.color.replace("text-", "bg-").replace("-400", "-500/60")}`} />
                    {item}
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </div>
      </Section>
    </PublicLayout>
  );
}

import React, { useRef } from "react";
import { motion, useInView } from "framer-motion";
import { Shield, Lock, Eye, Database, Bell, Mail } from "lucide-react";
import PublicLayout from "../../components/layout/PublicLayout.jsx";

const fadeUp = { hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0, transition: { duration: 0.5 } } };
function Section({ children, className = "" }) {
  const ref = useRef(null);
  const inView = useInView(ref, { once: true, margin: "-60px" });
  return <motion.section ref={ref} initial="hidden" animate={inView ? "visible" : "hidden"} className={className}>{children}</motion.section>;
}

const SECTIONS = [
  {
    icon: Database, title: "Information We Collect",
    content: [
      "Account information: name, email address, role, and department when you register.",
      "Usage data: pages visited, features used, search queries, and AI interaction logs.",
      "Device information: browser type, operating system, and IP address for security purposes.",
      "Documents you upload (Faculty/HOD only): stored securely and used solely to power AI responses for your institution.",
    ],
  },
  {
    icon: Eye, title: "How We Use Your Information",
    content: [
      "To provide and improve the CampusGPT platform and its AI features.",
      "To authenticate your identity and enforce role-based access control.",
      "To send notifications about document approvals, system updates, and relevant announcements.",
      "To analyse usage patterns and improve platform performance and reliability.",
      "We never sell your personal data to third parties.",
    ],
  },
  {
    icon: Lock, title: "Data Security",
    content: [
      "All data is encrypted in transit using TLS 1.3 and at rest using AES-256.",
      "Passwords are hashed using bcrypt with a minimum of 12 salt rounds.",
      "JWT access tokens expire after 15 minutes; refresh tokens use secure HTTP-only cookies.",
      "All admin actions are recorded in immutable audit logs.",
      "We perform regular security audits and vulnerability assessments.",
    ],
  },
  {
    icon: Shield, title: "Data Sharing",
    content: [
      "We do not share your personal data with third parties except as required by law.",
      "Your institution's uploaded documents are never shared outside your institutional boundary.",
      "We use MongoDB Atlas (AWS) for cloud database hosting with full data residency in India.",
      "AI processing is performed within our secure infrastructure — not sent to external AI providers with your raw documents.",
    ],
  },
  {
    icon: Bell, title: "Your Rights",
    content: [
      "Access: You can request a copy of all personal data we hold about you.",
      "Correction: You can update incorrect information from your account settings.",
      "Deletion: You can request deletion of your account and all associated data.",
      "Portability: You can export your data in standard formats (JSON, CSV).",
      "Objection: You can opt out of non-essential communications at any time.",
    ],
  },
  {
    icon: Mail, title: "Contact & Updates",
    content: [
      "For privacy-related enquiries, email privacy@campusgpt.in.",
      "We will respond to all privacy requests within 30 days.",
      "This policy was last updated on 1 January 2026.",
      "We will notify you by email of any material changes to this policy at least 30 days before they take effect.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <PublicLayout>
      <section className="relative py-24 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[400px] w-[600px] rounded-full bg-indigo-600/8 blur-[100px]" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <span className="inline-flex items-center gap-1.5 text-[10px] font-bold text-indigo-400 uppercase tracking-[0.15em] bg-indigo-500/10 border border-indigo-500/20 px-3 py-1 rounded-full">
              <Shield className="h-3 w-3" /> Legal
            </span>
          </motion.div>
          <motion.h1 initial={{ opacity: 0, y: 25 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="mt-5 text-4xl md:text-5xl font-extrabold tracking-tight">
            Privacy Policy
          </motion.h1>
          <motion.p initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }} className="mt-4 text-gray-400 text-sm max-w-xl mx-auto leading-relaxed">
            CampusGPT Technologies Pvt. Ltd. is committed to protecting your privacy. This policy explains what data we collect, how we use it, and your rights.
          </motion.p>
          <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.3 }} className="mt-2 text-xs text-gray-600">
            Last updated: 1 January 2026 · Effective: 1 January 2026
          </motion.p>
        </div>
      </section>

      <Section className="py-10 px-6 pb-24">
        <div className="max-w-3xl mx-auto space-y-6">
          {SECTIONS.map((s) => (
            <motion.div key={s.title} variants={fadeUp} className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-7">
              <div className="flex items-center gap-3 mb-4">
                <div className="h-9 w-9 rounded-xl bg-indigo-500/10 border border-indigo-500/15 flex items-center justify-center">
                  <s.icon className="h-4.5 w-4.5 text-indigo-400" />
                </div>
                <h2 className="font-bold text-white text-base">{s.title}</h2>
              </div>
              <ul className="space-y-2.5">
                {s.content.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-gray-400 leading-relaxed">
                    <span className="h-1.5 w-1.5 rounded-full bg-indigo-500/60 flex-shrink-0 mt-1.5" />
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

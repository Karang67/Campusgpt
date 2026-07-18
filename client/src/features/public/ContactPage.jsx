import React, { useRef, useState } from "react";
import { motion, useInView } from "framer-motion";
import {
  Mail, MessageSquare, Phone, MapPin, Send, CheckCircle, Zap,
  GraduationCap, Building2, Users, HelpCircle,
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

const CONTACT_OPTIONS = [
  {
    icon: GraduationCap, title: "For Students", description: "Questions about your account, AI features, or getting started.",
    email: "students@campusgpt.in", color: "text-indigo-400", bg: "bg-indigo-500/10", border: "border-indigo-500/20",
  },
  {
    icon: Building2, title: "For Institutions", description: "Institution plans, onboarding, and bulk licensing enquiries.",
    email: "institutions@campusgpt.in", color: "text-emerald-400", bg: "bg-emerald-500/10", border: "border-emerald-500/20",
  },
  {
    icon: Users, title: "Partnerships", description: "Strategic partnerships, integrations, and co-marketing opportunities.",
    email: "partnerships@campusgpt.in", color: "text-purple-400", bg: "bg-purple-500/10", border: "border-purple-500/20",
  },
  {
    icon: HelpCircle, title: "Technical Support", description: "Bug reports, API issues, or anything technical.",
    email: "support@campusgpt.in", color: "text-amber-400", bg: "bg-amber-500/10", border: "border-amber-500/20",
  },
];

export default function ContactPage() {
  const [form, setForm] = useState({ name: "", email: "", subject: "", message: "", type: "general" });
  const [submitted, setSubmitted] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = (e) => {
    e.preventDefault();
    setLoading(true);
    setTimeout(() => { setLoading(false); setSubmitted(true); }, 1200);
  };

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-indigo-600/10 blur-[120px]" />
        </div>
        <div className="relative max-w-2xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Tag><Mail className="h-3 w-3" /> Contact Us</Tag>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl font-extrabold tracking-tight leading-[1.1]"
          >
            We'd love to{" "}
            <span className="bg-gradient-to-r from-cyan-400 via-indigo-400 to-purple-400 bg-clip-text text-transparent">
              hear from you
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 text-gray-400 text-base max-w-xl mx-auto leading-relaxed"
          >
            Whether you're a student, faculty member, or looking to bring CampusGPT to your university — we're here to help.
          </motion.p>
        </div>
      </section>

      {/* Contact options */}
      <Section className="py-10 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={stagger} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            {CONTACT_OPTIONS.map((c) => (
              <motion.a
                key={c.title}
                href={`mailto:${c.email}`}
                variants={fadeUp}
                className={`block bg-[#0f0f1a] border ${c.border} rounded-2xl p-5 hover:shadow-lg transition-all duration-200 group`}
              >
                <div className={`h-10 w-10 rounded-xl ${c.bg} flex items-center justify-center mb-3 group-hover:scale-110 transition-transform`}>
                  <c.icon className={`h-5 w-5 ${c.color}`} />
                </div>
                <h3 className="font-semibold text-sm text-white mb-1">{c.title}</h3>
                <p className="text-xs text-gray-400 leading-relaxed mb-3">{c.description}</p>
                <p className={`text-xs font-medium ${c.color}`}>{c.email}</p>
              </motion.a>
            ))}
          </motion.div>
        </div>
      </Section>

      {/* Form + Info */}
      <Section className="py-16 px-6 pb-24">
        <div className="max-w-5xl mx-auto grid lg:grid-cols-5 gap-10">
          {/* Form */}
          <motion.div variants={fadeUp} className="lg:col-span-3">
            <div className="bg-[#0f0f1a] border border-white/5 rounded-3xl p-8">
              <h2 className="text-xl font-bold mb-6">Send us a message</h2>
              {submitted ? (
                <div className="text-center py-16">
                  <div className="h-16 w-16 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center mx-auto mb-4">
                    <CheckCircle className="h-8 w-8 text-emerald-400" />
                  </div>
                  <h3 className="font-bold text-lg text-white mb-2">Message sent!</h3>
                  <p className="text-sm text-gray-400">We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <div className="grid sm:grid-cols-2 gap-4">
                    <div>
                      <label className="text-xs font-medium text-gray-400 mb-1.5 block">Full Name *</label>
                      <input
                        required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })}
                        placeholder="Your name"
                        className="w-full bg-white/5 border border-white/8 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 transition"
                      />
                    </div>
                    <div>
                      <label className="text-xs font-medium text-gray-400 mb-1.5 block">Email Address *</label>
                      <input
                        required type="email" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })}
                        placeholder="your@email.com"
                        className="w-full bg-white/5 border border-white/8 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 transition"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-400 mb-1.5 block">I am a</label>
                    <select
                      value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}
                      className="w-full bg-white/5 border border-white/8 rounded-xl px-4 py-3 text-sm text-white focus:outline-none focus:border-indigo-500/50 transition"
                    >
                      <option value="student" className="bg-[#0f0f1a]">Student</option>
                      <option value="faculty" className="bg-[#0f0f1a]">Faculty Member</option>
                      <option value="institution" className="bg-[#0f0f1a]">Institution / University</option>
                      <option value="other" className="bg-[#0f0f1a]">Other</option>
                    </select>
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-400 mb-1.5 block">Subject *</label>
                    <input
                      required value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}
                      placeholder="How can we help?"
                      className="w-full bg-white/5 border border-white/8 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 transition"
                    />
                  </div>
                  <div>
                    <label className="text-xs font-medium text-gray-400 mb-1.5 block">Message *</label>
                    <textarea
                      required rows={5} value={form.message} onChange={(e) => setForm({ ...form, message: e.target.value })}
                      placeholder="Tell us more..."
                      className="w-full bg-white/5 border border-white/8 rounded-xl px-4 py-3 text-sm text-white placeholder-gray-600 focus:outline-none focus:border-indigo-500/50 focus:bg-indigo-500/5 transition resize-none"
                    />
                  </div>
                  <button
                    type="submit" disabled={loading}
                    className="w-full flex items-center justify-center gap-2 py-3.5 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-xl font-semibold text-sm shadow-lg shadow-indigo-600/20 transition-all duration-200 disabled:opacity-60"
                  >
                    {loading ? (
                      <><div className="h-4 w-4 border-2 border-white/30 border-t-white rounded-full animate-spin" /> Sending...</>
                    ) : (
                      <><Send className="h-4 w-4" /> Send Message</>
                    )}
                  </button>
                </form>
              )}
            </div>
          </motion.div>

          {/* Info sidebar */}
          <motion.div variants={fadeUp} className="lg:col-span-2 space-y-5">
            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6">
              <h3 className="font-semibold text-sm text-white mb-4">Get in touch directly</h3>
              <ul className="space-y-4">
                <li className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-lg bg-indigo-500/10 flex items-center justify-center flex-shrink-0">
                    <Mail className="h-4 w-4 text-indigo-400" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-300">General Email</p>
                    <a href="mailto:hello@campusgpt.in" className="text-xs text-indigo-400 hover:underline">hello@campusgpt.in</a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-lg bg-emerald-500/10 flex items-center justify-center flex-shrink-0">
                    <Phone className="h-4 w-4 text-emerald-400" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-300">Phone Support</p>
                    <p className="text-xs text-gray-500">Mon–Fri, 9am–6pm IST</p>
                    <a href="tel:+918000000000" className="text-xs text-emerald-400 hover:underline">+91 80000 00000</a>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <div className="h-8 w-8 rounded-lg bg-purple-500/10 flex items-center justify-center flex-shrink-0">
                    <MapPin className="h-4 w-4 text-purple-400" />
                  </div>
                  <div>
                    <p className="text-xs font-medium text-gray-300">Registered Office</p>
                    <p className="text-xs text-gray-500 leading-relaxed">CampusGPT Technologies Pvt. Ltd.<br />Bangalore, Karnataka 560001<br />India</p>
                  </div>
                </li>
              </ul>
            </div>

            <div className="bg-[#0f0f1a] border border-white/5 rounded-2xl p-6">
              <div className="flex items-center gap-2 mb-3">
                <Zap className="h-4 w-4 text-amber-400" />
                <h3 className="font-semibold text-sm text-white">Response Times</h3>
              </div>
              <ul className="space-y-2.5 text-xs">
                {[
                  { type: "General enquiries", time: "Within 24 hours" },
                  { type: "Technical support", time: "Within 4 hours" },
                  { type: "Institution sales", time: "Within 2 hours" },
                  { type: "Urgent issues", time: "Within 1 hour" },
                ].map((r) => (
                  <li key={r.type} className="flex items-center justify-between">
                    <span className="text-gray-500">{r.type}</span>
                    <span className="text-emerald-400 font-medium">{r.time}</span>
                  </li>
                ))}
              </ul>
            </div>
          </motion.div>
        </div>
      </Section>
    </PublicLayout>
  );
}

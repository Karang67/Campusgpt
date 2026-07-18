import React, { useRef, useState } from "react";
import { Link } from "react-router-dom";
import { motion, useInView } from "framer-motion";
import {
  CheckCircle, ArrowRight, Star, Zap,
  GraduationCap, Users, Shield, Sparkles, ChevronRight,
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

const PLANS = [
  {
    id: "free",
    name: "Starter",
    icon: GraduationCap,
    price: { monthly: "Free", annual: "Free" },
    tagline: "Perfect for individual students",
    description: "Get started with AI-powered campus knowledge at no cost.",
    color: "text-gray-300",
    bg: "bg-white/5",
    border: "border-white/8",
    highlight: false,
    cta: "Get Started Free",
    ctaLink: "/register",
    features: [
      "AI Knowledge Chat (50 queries/day)",
      "Smart Document Search",
      "PDF Chat (3 PDFs/day)",
      "Study Planner (Basic)",
      "Placement Assistant",
      "Notifications",
    ],
    notIncluded: [
      "Document Upload",
      "Analytics Dashboard",
      "Team Collaboration",
      "Priority Support",
    ],
  },
  {
    id: "pro",
    name: "Pro",
    icon: Sparkles,
    price: { monthly: "₹299", annual: "₹199" },
    priceSuffix: "/month",
    tagline: "For power users and serious learners",
    description: "Unlock unlimited AI queries, advanced study tools, and premium features.",
    color: "text-indigo-300",
    bg: "bg-indigo-600/10",
    border: "border-indigo-500/30",
    highlight: true,
    badge: "Most Popular",
    cta: "Start Pro Trial",
    ctaLink: "/register",
    features: [
      "Unlimited AI Knowledge Chat",
      "Unlimited PDF Chat",
      "Advanced Study Planner with AI scheduling",
      "Placement Roadmaps & Mock Interviews",
      "Priority document search",
      "Analytics for personal insights",
      "Email & in-app support",
      "Early access to new features",
    ],
    notIncluded: [
      "Document Upload (Faculty only)",
      "HOD Approval Dashboard",
    ],
  },
  {
    id: "institution",
    name: "Institution",
    icon: Shield,
    price: { monthly: "Custom", annual: "Custom" },
    tagline: "For departments and universities",
    description: "Full-platform deployment for your entire institution with all admin capabilities.",
    color: "text-purple-300",
    bg: "bg-purple-600/10",
    border: "border-purple-500/20",
    highlight: false,
    cta: "Contact Sales",
    ctaLink: "#",
    features: [
      "Everything in Pro",
      "Faculty document uploads & approvals",
      "HOD & Admin dashboards",
      "Super Admin system controls",
      "Department analytics & audit logs",
      "Custom branding & domain",
      "SSO / LDAP integration",
      "Dedicated onboarding support",
      "SLA & uptime guarantee",
      "Custom AI model fine-tuning",
    ],
    notIncluded: [],
  },
];

const FAQ_PRICING = [
  { q: "Is the Starter plan really free forever?", a: "Yes! The Starter plan is completely free with no credit card required. You get generous daily limits that cover most student use-cases." },
  { q: "Can I switch plans later?", a: "Absolutely. You can upgrade or downgrade your plan at any time. Changes take effect immediately and billing is prorated." },
  { q: "What payment methods do you accept?", a: "We accept UPI, credit/debit cards, and net banking for Pro plans. Institution plans use invoice-based billing." },
  { q: "How does Institution pricing work?", a: "Institution pricing is based on the number of active users and departments. Contact our sales team for a custom quote tailored to your university." },
  { q: "Do students need to pay separately for an Institution plan?", a: "No. When your institution subscribes, all enrolled students, faculty, and staff get access as part of the institutional subscription." },
];

function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border border-white/5 rounded-2xl overflow-hidden">
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between px-5 py-4 text-left hover:bg-white/2 transition"
      >
        <span className="text-sm font-medium text-gray-200 pr-4">{q}</span>
        <ChevronRight className={`h-4 w-4 text-gray-500 flex-shrink-0 transition-transform ${open ? "rotate-90" : ""}`} />
      </button>
      {open && (
        <div className="px-5 pb-5">
          <p className="text-xs text-gray-400 leading-relaxed">{a}</p>
        </div>
      )}
    </div>
  );
}

export default function PricingPage() {
  const [annual, setAnnual] = useState(false);

  return (
    <PublicLayout>
      {/* ── Hero ── */}
      <section className="relative py-28 px-6 text-center overflow-hidden">
        <div className="pointer-events-none absolute inset-0">
          <div className="absolute -top-40 left-1/2 -translate-x-1/2 h-[500px] w-[700px] rounded-full bg-indigo-600/10 blur-[120px]" />
          <div className="absolute top-1/2 right-0 h-[300px] w-[300px] rounded-full bg-purple-600/8 blur-[100px]" />
        </div>
        <div className="relative max-w-3xl mx-auto">
          <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }}>
            <Tag><Star className="h-3 w-3" /> Transparent Pricing</Tag>
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1, duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="mt-5 text-5xl md:text-6xl font-extrabold tracking-tight leading-[1.1]"
          >
            Simple pricing,{" "}
            <span className="bg-gradient-to-r from-indigo-400 via-purple-400 to-pink-400 bg-clip-text text-transparent">
              no surprises
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2, duration: 0.55 }}
            className="mt-5 text-gray-400 text-lg max-w-xl mx-auto leading-relaxed"
          >
            Start free. Upgrade when you need more. Scale your entire institution without hidden fees.
          </motion.p>

          {/* Toggle */}
          <motion.div
            initial={{ opacity: 0, y: 15 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="mt-8 inline-flex items-center gap-3 bg-white/5 border border-white/8 rounded-full p-1"
          >
            <button
              onClick={() => setAnnual(false)}
              className={`px-5 py-2 rounded-full text-xs font-semibold transition ${!annual ? "bg-indigo-600 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
            >
              Monthly
            </button>
            <button
              onClick={() => setAnnual(true)}
              className={`flex items-center gap-2 px-5 py-2 rounded-full text-xs font-semibold transition ${annual ? "bg-indigo-600 text-white shadow-lg" : "text-gray-400 hover:text-white"}`}
            >
              Annual <span className="text-emerald-400 font-bold text-[10px]">-33%</span>
            </button>
          </motion.div>
        </div>
      </section>

      {/* ── Plans ── */}
      <Section className="pb-20 px-6">
        <div className="max-w-6xl mx-auto">
          <motion.div variants={stagger} className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
            {PLANS.map((plan) => {
              const Icon = plan.icon;
              const price = annual ? plan.price.annual : plan.price.monthly;
              return (
                <motion.div
                  key={plan.id}
                  variants={fadeUp}
                  className={`relative rounded-3xl border ${plan.border} p-7 flex flex-col gap-6 transition-all ${
                    plan.highlight
                      ? "bg-gradient-to-b from-indigo-600/15 via-indigo-600/5 to-[#0d0d1a] shadow-2xl shadow-indigo-600/20 scale-[1.02]"
                      : "bg-[#0f0f1a]"
                  }`}
                >
                  {plan.badge && (
                    <div className="absolute -top-3.5 left-1/2 -translate-x-1/2 bg-gradient-to-r from-indigo-600 to-purple-600 text-white text-[10px] font-bold uppercase tracking-widest px-4 py-1 rounded-full shadow-lg">
                      {plan.badge}
                    </div>
                  )}

                  {/* Header */}
                  <div>
                    <div className={`h-11 w-11 rounded-2xl ${plan.bg} border ${plan.border} flex items-center justify-center mb-4`}>
                      <Icon className={`h-5 w-5 ${plan.color}`} />
                    </div>
                    <h3 className="text-xl font-extrabold text-white">{plan.name}</h3>
                    <p className={`text-xs mt-0.5 ${plan.color}`}>{plan.tagline}</p>
                  </div>

                  {/* Price */}
                  <div className="border-t border-b border-white/5 py-5">
                    <p className="text-4xl font-black text-white">
                      {price}
                      {plan.priceSuffix && <span className="text-sm font-normal text-gray-500 ml-1">{annual ? "/month billed annually" : plan.priceSuffix}</span>}
                    </p>
                    <p className="text-xs text-gray-500 mt-1">{plan.description}</p>
                  </div>

                  {/* Features */}
                  <ul className="space-y-2.5 flex-1">
                    {plan.features.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-gray-300">
                        <CheckCircle className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                        {f}
                      </li>
                    ))}
                    {plan.notIncluded.map((f) => (
                      <li key={f} className="flex items-start gap-2 text-xs text-gray-600 line-through">
                        <span className="h-3.5 w-3.5 border border-white/10 rounded-full shrink-0 mt-0.5 inline-block" />
                        {f}
                      </li>
                    ))}
                  </ul>

                  {/* CTA */}
                  <Link
                    to={plan.ctaLink}
                    className={`block w-full text-center py-3 rounded-xl font-semibold text-sm transition ${
                      plan.highlight
                        ? "bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 shadow-lg shadow-indigo-600/25"
                        : "bg-white/5 hover:bg-white/10 border border-white/10 text-gray-300"
                    }`}
                  >
                    {plan.cta}
                  </Link>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </Section>

      {/* ── Comparison note ── */}
      <Section className="py-10 px-6">
        <div className="max-w-4xl mx-auto text-center">
          <motion.p variants={fadeUp} className="text-xs text-gray-500">
            All prices are in Indian Rupees (INR) and exclude applicable taxes. Institution plans are invoiced annually.
            <Link to="/roles" className="text-indigo-400 hover:underline ml-1">Compare feature access by role →</Link>
          </motion.p>
        </div>
      </Section>

      {/* ── FAQ ── */}
      <Section className="py-16 px-6">
        <div className="max-w-2xl mx-auto">
          <motion.div variants={fadeUp} className="text-center mb-10">
            <Tag><Zap className="h-3 w-3" /> FAQ</Tag>
            <h2 className="mt-4 text-3xl font-extrabold">Pricing questions answered</h2>
          </motion.div>
          <motion.div variants={stagger} className="space-y-3">
            {FAQ_PRICING.map((item) => (
              <motion.div key={item.q} variants={fadeUp}>
                <FaqItem q={item.q} a={item.a} />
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
            <h2 className="text-3xl font-extrabold mb-3">Start free today</h2>
            <p className="text-gray-400 mb-8 text-sm max-w-md mx-auto">
              No credit card needed for the Starter plan. Upgrade anytime as your needs grow.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <Link
                to="/register"
                className="group inline-flex items-center justify-center gap-2 px-8 py-4 bg-gradient-to-r from-indigo-600 to-purple-600 hover:from-indigo-500 hover:to-purple-500 rounded-2xl font-semibold shadow-2xl shadow-indigo-600/30 transition-all duration-200"
              >
                Get Started Free <ArrowRight className="h-4 w-4 group-hover:translate-x-0.5 transition-transform" />
              </Link>
              <a
                href="#"
                className="inline-flex items-center justify-center gap-1.5 px-8 py-4 bg-white/5 hover:bg-white/8 border border-white/10 rounded-2xl font-medium transition text-sm text-gray-300"
              >
                Contact Sales <ChevronRight className="h-4 w-4" />
              </a>
            </div>
          </div>
        </motion.div>
      </Section>
    </PublicLayout>
  );
}

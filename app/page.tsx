// HomePage.tsx  (app/page.tsx)
"use client";
import { useRef } from "react";
import { motion, useInView } from "framer-motion";
import {
  ChevronDown,
  Shield,
  Scale,
  Globe,
  Upload,
  Link as LinkIcon,
  Search,
  Lock,
  Eye,
  FileCheck,
  ArrowRight,
} from "lucide-react";
import Link from "next/link";
import FeatureBoxes from "@/components/FeatureBoxes";

/* ------------------------------------------------------------------ */
/*  Reusable scroll-triggered wrapper                                  */
/* ------------------------------------------------------------------ */
function FadeInWhenVisible({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: "-80px" });

  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 32 }}
      animate={isInView ? { opacity: 1, y: 0 } : {}}
      transition={{ duration: 0.5, delay, ease: "easeOut" }}
      className={className}
    >
      {children}
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Data                                                               */
/* ------------------------------------------------------------------ */
const STEPS = [
  {
    num: "01",
    icon: Upload,
    title: "Upload Evidence",
    desc: "Submit digital evidence through our secure portal. Files are encrypted the moment they leave your device.",
  },
  {
    num: "02",
    icon: LinkIcon,
    title: "Blockchain Seals It",
    desc: "A unique cryptographic hash is generated and recorded on-chain, creating an immutable timestamp and proof of integrity.",
  },
  {
    num: "03",
    icon: Search,
    title: "Verify Anytime",
    desc: "Courts, lawyers, or auditors can independently verify that evidence has never been altered since submission.",
  },
];

const BENEFITS = [
  {
    icon: Lock,
    title: "Tamper-Proof Storage",
    desc: "Every piece of evidence is cryptographically sealed. Any modification breaks the hash, making tampering instantly detectable.",
  },
  {
    icon: Eye,
    title: "Full Chain of Custody",
    desc: "Track every access, transfer, and viewing event with immutable audit logs from submission to courtroom.",
  },
  {
    icon: FileCheck,
    title: "Court-Ready Reports",
    desc: "Generate verifiable integrity certificates accepted by judicial systems, complete with blockchain proof.",
  },
  {
    icon: Globe,
    title: "Decentralized Trust",
    desc: "No single point of failure or control. Evidence integrity is guaranteed by the network, not by any one institution.",
  },
];

const STATS = [
  { value: "100%", label: "Tamper-Proof" },
  { value: "< 2s", label: "Verification Time" },
  { value: "24/7", label: "Audit Access" },
  { value: "256-bit", label: "Encryption" },
];

/* ------------------------------------------------------------------ */
/*  Page                                                               */
/* ------------------------------------------------------------------ */
export default function HomePage() {
  const actionsRef = useRef<HTMLDivElement>(null);

  const scrollDown = () =>
    actionsRef.current?.scrollIntoView({ behavior: "smooth" });

  return (
    <main className="bg-background text-foreground min-h-screen page-fade">
      {/* ============================================================ */}
      {/*  1. HERO                                                      */}
      {/* ============================================================ */}
      <section className="relative flex flex-col items-center justify-center gap-6 py-20 md:py-28 px-6 bg-gradient-to-b from-muted/50 to-background">
        <div className="max-w-3xl text-center">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-4xl sm:text-5xl md:text-6xl font-bold leading-tight"
          >
            Blockchain for{" "}
            <span className="bg-gradient-to-r from-emerald-500 to-emerald-400 bg-clip-text text-transparent">
              Justice
            </span>
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.15 }}
            className="text-lg md:text-xl text-muted-foreground mt-6 leading-relaxed max-w-2xl mx-auto"
          >
            A ready-to-use, blockchain-based evidence management system that
            preserves the sanctity of evidence presented in courts.
          </motion.p>
        </div>

        {/* Trust indicators */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.3 }}
          className="flex flex-wrap items-center justify-center gap-6 mt-2 text-sm text-muted-foreground"
        >
          <span className="inline-flex items-center gap-1.5">
            <Shield size={14} className="text-primary" /> Immutable Records
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Scale size={14} className="text-primary" /> Court-Ready
          </span>
          <span className="inline-flex items-center gap-1.5">
            <Globe size={14} className="text-primary" /> Decentralized
          </span>
        </motion.div>

        {/* Primary CTA */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.4 }}
        >
          <Link
            href="/get-started"
            className="mt-4 inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg text-lg font-semibold shadow-lg hover:bg-primary/90 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5"
          >
            Get Started
            <ArrowRight size={18} />
          </Link>
        </motion.div>

        {/* Scroll hint */}
        <button
          onClick={scrollDown}
          aria-label="Scroll down"
          className="mt-8 scroll-chevron text-muted-foreground hover:text-foreground transition-colors"
        >
          <ChevronDown size={28} />
        </button>
      </section>

      {/* ============================================================ */}
      {/*  2. TRUST BAR  (stats strip)                                  */}
      {/* ============================================================ */}
      <section className="border-y border-border bg-muted/30">
        <div className="max-w-5xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-6 py-10 px-6">
          {STATS.map((s, i) => (
            <FadeInWhenVisible key={i} delay={i * 0.1} className="text-center">
              <p className="text-2xl md:text-3xl font-bold text-foreground">
                {s.value}
              </p>
              <p className="text-sm text-muted-foreground mt-1">{s.label}</p>
            </FadeInWhenVisible>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  3. HOW IT WORKS  (replaces slideshow)                        */}
      {/* ============================================================ */}
      <section className="py-20 md:py-28 px-6">
        <FadeInWhenVisible className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="section-heading">How It Works</h2>
          <p className="text-muted-foreground mt-4">
            Three steps from evidence submission to courtroom-ready
            verification.
          </p>
        </FadeInWhenVisible>

        <div className="max-w-5xl mx-auto grid md:grid-cols-3 gap-8 md:gap-6 relative">
          {/* Connecting line (desktop only) */}
          <div className="hidden md:block absolute top-14 left-[16.67%] right-[16.67%] h-[2px] bg-border" />

          {STEPS.map((step, i) => (
            <FadeInWhenVisible key={i} delay={i * 0.15}>
              <div className="relative flex flex-col items-center text-center p-6 rounded-xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300 group">
                {/* Step number badge */}
                <span className="absolute -top-3 right-4 text-[11px] font-bold tracking-widest text-muted-foreground/50 uppercase">
                  Step {step.num}
                </span>

                {/* Icon circle */}
                <div className="w-14 h-14 rounded-full bg-primary/10 flex items-center justify-center mb-5 group-hover:bg-primary/20 transition-colors">
                  <step.icon size={24} className="text-primary" />
                </div>

                <h3 className="text-lg font-semibold mb-2">{step.title}</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  {step.desc}
                </p>
              </div>
            </FadeInWhenVisible>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  4. QUICK ACTIONS  (FeatureBoxes)                             */}
      {/* ============================================================ */}
      <section ref={actionsRef} className="py-16 md:py-20 px-6 bg-muted/40">
        <FadeInWhenVisible className="text-center mb-10">
          <h2 className="section-heading">Quick Actions</h2>
          <p className="text-muted-foreground mt-4 max-w-lg mx-auto">
            Register cases, submit evidence, and explore the
            blockchain-secured database.
          </p>
        </FadeInWhenVisible>

        <FeatureBoxes />
      </section>

      {/* ============================================================ */}
      {/*  5. WHY SECUREX  (benefits grid)                              */}
      {/* ============================================================ */}
      <section className="py-20 md:py-28 px-6">
        <FadeInWhenVisible className="text-center max-w-2xl mx-auto mb-16">
          <h2 className="section-heading">Why SecureX</h2>
          <p className="text-muted-foreground mt-4">
            Built from the ground up for legal-grade digital evidence
            management.
          </p>
        </FadeInWhenVisible>

        <div className="max-w-5xl mx-auto grid sm:grid-cols-2 gap-6">
          {BENEFITS.map((b, i) => (
            <FadeInWhenVisible key={i} delay={i * 0.1}>
              <div className="flex gap-4 p-6 rounded-xl bg-card border border-border shadow-sm hover:shadow-md hover:border-primary/30 transition-all duration-300">
                <div className="shrink-0 w-11 h-11 rounded-lg bg-primary/10 flex items-center justify-center">
                  <b.icon size={20} className="text-primary" />
                </div>
                <div>
                  <h3 className="font-semibold mb-1">{b.title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed">
                    {b.desc}
                  </p>
                </div>
              </div>
            </FadeInWhenVisible>
          ))}
        </div>
      </section>

      {/* ============================================================ */}
      {/*  6. CTA BANNER                                                */}
      {/* ============================================================ */}
      <section className="py-16 md:py-20 px-6 bg-muted/40 border-y border-border">
        <FadeInWhenVisible className="max-w-3xl mx-auto text-center">
          <h2 className="text-2xl md:text-3xl font-bold">
            Ready to Secure Your Evidence?
          </h2>
          <p className="text-muted-foreground mt-4 max-w-xl mx-auto">
            Join the shift toward tamper-proof, blockchain-verified evidence
            management. Get started in minutes.
          </p>
          <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mt-8">
            <Link
              href="/get-started"
              className="inline-flex items-center gap-2 px-8 py-4 bg-primary text-primary-foreground rounded-lg text-lg font-semibold shadow-lg hover:bg-primary/90 transition-all duration-200 hover:shadow-xl hover:-translate-y-0.5"
            >
              Get Started
              <ArrowRight size={18} />
            </Link>
          </div>
        </FadeInWhenVisible>
      </section>

      {/* ============================================================ */}
      {/*  7. FOOTER  (clean & minimal)                                 */}
      {/* ============================================================ */}
      <footer className="py-12 border-t border-border/40 bg-background">
        <div className="max-w-6xl mx-auto px-6 flex flex-col items-center text-center gap-4">
          <h2 className="text-2xl font-extrabold tracking-widest uppercase">
            SecureX
          </h2>

          <div className="flex items-center gap-3 text-[10px] md:text-xs uppercase tracking-[0.25em] text-muted-foreground/60 font-semibold">
            <span>Immutable</span>
            <span className="w-1 h-1 bg-emerald-500 rounded-full" />
            <span>Traceable</span>
            <span className="w-1 h-1 bg-emerald-500 rounded-full" />
            <span>Verifiable</span>
          </div>

          <p className="text-sm text-muted-foreground">
            Tamper-proof evidence for a transparent future.
          </p>
        </div>
      </footer>
    </main>
  );
}
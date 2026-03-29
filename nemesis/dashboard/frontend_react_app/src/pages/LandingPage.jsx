import { Link } from 'react-router-dom';
import { motion, useScroll, useTransform } from 'framer-motion';
import { useRef, useState, useEffect } from 'react';
import { fadeUp, fadeUpSlow, fadeIn, staggerItem, easeOut, withDelay } from '../components/animations';
import { SectionDivider } from '../components/UIComponents';

/* ═══════════════════════════════════════════════════════════════════
   NEMESIS Lite+ — Landing Page
   TitanGate-inspired scroll-driven storytelling experience
   ═══════════════════════════════════════════════════════════════════ */

// ── Animated counter hook ────────────────────────────────────────────
function useCounter(target, duration = 2000) {
  const [count, setCount] = useState(0);
  const [started, setStarted] = useState(false);

  useEffect(() => {
    if (!started) return;
    let start = 0;
    const step = target / (duration / 16);
    const timer = setInterval(() => {
      start += step;
      if (start >= target) { setCount(target); clearInterval(timer); }
      else setCount(Math.floor(start));
    }, 16);
    return () => clearInterval(timer);
  }, [started, target, duration]);

  return [count, () => setStarted(true)];
}

function AnimatedNumber({ value, suffix = '' }) {
  const [count, trigger] = useCounter(value, 1800);
  return (
    <motion.span
      onViewportEnter={trigger}
      viewport={{ once: true }}
      className="stat-number text-white"
    >
      {count}{suffix}
    </motion.span>
  );
}

// ── Features data ────────────────────────────────────────────────────

const features = [
  {
    label: 'OBSERVE',
    title: 'Passive Network Intelligence',
    desc: 'Silent ARP monitoring discovers every device on your network without generating detectable traffic.',
  },
  {
    label: 'ORIENT',
    title: 'Autonomous Risk Assessment',
    desc: 'Cross-references device fingerprints against vulnerability databases. Calculates real-time threat scores.',
  },
  {
    label: 'DECIDE',
    title: 'Behavioral Threat Detection',
    desc: 'Heuristic analysis identifies SYN floods, port scans, and brute-force attacks within milliseconds.',
  },
  {
    label: 'ACT',
    title: 'Automated Countermeasures',
    desc: 'Deploys decoy honeypots and enforces network isolation autonomously. No human intervention required.',
  },
];

const oodaSteps = [
  { label: 'OBSERVE', desc: 'Monitor & Discover' },
  { label: 'ORIENT', desc: 'Fingerprint & Score' },
  { label: 'DECIDE', desc: 'Detect & Classify' },
  { label: 'ACT', desc: 'Trap & Isolate' },
];

export default function LandingPage() {
  const heroRef = useRef(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const heroOpacity = useTransform(scrollYProgress, [0, 0.8], [1, 0]);
  const heroScale = useTransform(scrollYProgress, [0, 0.8], [1, 0.97]);

  return (
    <div className="min-h-screen bg-[#050508]">

      {/* ════════════════════════════════════════════════════════════
          HERO — Full viewport, cinematic
          ════════════════════════════════════════════════════════════ */}
      <motion.section
        ref={heroRef}
        style={{ opacity: heroOpacity, scale: heroScale }}
        className="relative min-h-screen flex flex-col items-center justify-center overflow-hidden"
      >
        {/* Ambient glow */}
        <div className="absolute inset-0 pointer-events-none">
          <div className="absolute top-1/3 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[900px] h-[600px] bg-[#3B82F6]/[0.03] rounded-full blur-[120px]" />
          <div className="absolute bottom-1/4 left-1/3 w-[600px] h-[400px] bg-[#2563EB]/[0.02] rounded-full blur-[100px]" />
        </div>

        {/* Grid overlay */}
        <div
          className="absolute inset-0 opacity-[0.015]"
          style={{
            backgroundImage: 'linear-gradient(rgba(255,255,255,0.3) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.3) 1px, transparent 1px)',
            backgroundSize: '80px 80px',
          }}
        />

        <div className="relative text-center px-6 max-w-3xl">
          {/* Status */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.3, duration: 1 }}
            className="mb-12"
          >
            <span className="label-accent tracking-[0.25em]">AUTONOMOUS DEFENSE SYSTEM</span>
          </motion.div>

          {/* Headline */}
          <motion.h1
            initial={{ opacity: 0, y: 50 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5, duration: 1.2, ease: easeOut }}
            className="heading-hero mb-8"
          >
            The Edge Has
            <br />
            <span className="text-white/40">a New Guardian</span>
          </motion.h1>

          {/* Sub */}
          <motion.p
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8, duration: 1, ease: easeOut }}
            className="body-large max-w-2xl mx-auto mb-16"
          >
            NEMESIS Lite+ silently monitors your IoT perimeter, identifies threats
            before they surface, and deploys autonomous countermeasures.
          </motion.p>

          {/* Navigation links - TitanGate style */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 1.1, duration: 0.8, ease: easeOut }}
            className="flex items-center justify-center gap-6 flex-wrap"
          >
            {['VISION', 'CAPABILITIES', 'METRICS', 'COMMAND'].map((label, i) => (
              <span
                key={label}
                className="label-upper text-white/25 hover:text-white/60 cursor-pointer transition-colors duration-500"
              >
                {label}
                {i < 3 && <span className="ml-6 text-white/10">/</span>}
              </span>
            ))}
          </motion.div>
        </div>

        {/* Scroll indicator */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 2, duration: 1 }}
          className="absolute bottom-12 left-1/2 -translate-x-1/2"
        >
          <div className="w-[1px] h-12 bg-gradient-to-b from-transparent via-white/20 to-transparent" />
        </motion.div>
      </motion.section>

      {/* ════════════════════════════════════════════════════════════
          MANIFESTO — Large text blocks
          ════════════════════════════════════════════════════════════ */}
      <section className="section-gap">
        <div className="container-main">
          <motion.div {...fadeUpSlow} className="max-w-4xl">
            <span className="label-accent mb-8 block">THE PROBLEM</span>
            <h2 className="heading-section mb-8">
              Your IoT network is
              <br />
              <span className="text-white/30">an open invitation.</span>
            </h2>
            <p className="body-large max-w-2xl">
              Every connected sensor, camera, and hub is a potential entry point.
              Traditional firewalls weren't designed for the edge. NEMESIS was.
            </p>
          </motion.div>
        </div>
      </section>

      <SectionDivider />

      {/* ════════════════════════════════════════════════════════════
          FEATURES — Minimal cards with large spacing
          ════════════════════════════════════════════════════════════ */}
      <section className="section-gap">
        <div className="container-main">
          <motion.div {...fadeUp} className="mb-20">
            <span className="label-accent mb-6 block">DEFENSE LAYERS</span>
            <h2 className="heading-section">
              Four phases.<br />
              <span className="text-white/30">Zero latency.</span>
            </h2>
          </motion.div>

          <div className="space-y-6">
            {features.map((f, i) => (
              <motion.div
                key={f.label}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: '-60px' }}
                transition={{ delay: i * 0.08, duration: 0.8, ease: easeOut }}
              >
                <div className="glass-card p-8 flex flex-col md:flex-row md:items-start gap-8 md:gap-12 group">
                  <div className="shrink-0">
                    <span className="label-accent">{f.label}</span>
                  </div>
                  <div>
                    <h3 className="text-2xl md:text-3xl font-light text-white mb-4 tracking-tight">
                      {f.title}
                    </h3>
                    <p className="body-large max-w-lg">{f.desc}</p>
                  </div>
                </div>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ════════════════════════════════════════════════════════════
          OODA FLOW — Horizontal pipeline
          ════════════════════════════════════════════════════════════ */}
      <section className="section-gap">
        <div className="container-main">
          <motion.div {...fadeUp} className="text-center mb-24">
            <span className="label-accent mb-6 block">SECURITY LOOP</span>
            <h2 className="heading-section">
              Continuous. Autonomous.
              <br />
              <span className="text-white/30">Always watching.</span>
            </h2>
          </motion.div>

          <div className="flex flex-col md:flex-row items-center justify-between gap-3">
            {oodaSteps.map((step, i) => (
              <motion.div
                key={step.label}
                initial={{ opacity: 0, y: 30 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.12, duration: 0.8, ease: easeOut }}
                className="flex items-center gap-3 w-full"
              >
                <div className="glass-card corner-brackets p-6 md:p-8 text-center flex-1 group hover:border-[#3B82F6]/20">
                  <div className="text-2xl md:text-3xl font-light text-white mb-3 tracking-tight group-hover:text-[#60A5FA] transition-colors duration-500">
                    {step.label}
                  </div>
                  <p className="text-sm text-white/30 font-light">{step.desc}</p>
                </div>
                {i < oodaSteps.length - 1 && (
                  <div className="hidden md:block shrink-0 w-8">
                    <div className="w-full h-[1px] bg-gradient-to-r from-white/10 to-white/5" />
                  </div>
                )}
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ════════════════════════════════════════════════════════════
          METRICS — Animated counters, massive numbers
          ════════════════════════════════════════════════════════════ */}
      <section className="section-gap relative">
        {/* Subtle ambient glow */}
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[800px] h-[400px] bg-[#3B82F6]/[0.02] rounded-full blur-[100px] pointer-events-none" />

        <div className="container-main relative">
          <motion.div {...fadeUp} className="mb-20">
            <span className="label-accent mb-6 block">SYSTEM METRICS</span>
            <h2 className="heading-section">
              Numbers that<br />
              <span className="text-white/30">defend themselves.</span>
            </h2>
          </motion.div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 md:gap-12">
            {[
              { value: 12, suffix: '', label: 'Devices Monitored' },
              { value: 100, suffix: '%', label: 'Passive Detection' },
              { value: 50, suffix: 'ms', label: 'Response Latency' },
              { value: 24, suffix: '/7', label: 'Autonomous Guard' },
            ].map((stat, i) => (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: i * 0.1, duration: 0.8, ease: easeOut }}
                className="text-center md:text-left"
              >
                <AnimatedNumber value={stat.value} suffix={stat.suffix} />
                <p className="text-sm text-white/25 font-light mt-3">{stat.label}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      <SectionDivider />

      {/* ════════════════════════════════════════════════════════════
          DEMO PREVIEW — Cinematic dashboard preview
          ════════════════════════════════════════════════════════════ */}
      <section className="section-gap">
        <div className="container-main">
          <motion.div {...fadeUp} className="text-center mb-20">
            <span className="label-accent mb-6 block">COMMAND CENTER</span>
            <h2 className="heading-section">
              See everything.<br />
              <span className="text-white/30">Control everything.</span>
            </h2>
          </motion.div>

          <motion.div
            {...fadeUpSlow}
            className="glass-card p-6 md:p-8 corner-brackets"
          >
            {/* Mock stat row */}
            <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-10">
              {[
                { label: 'Devices', value: '12', color: '#60A5FA' },
                { label: 'Threats', value: '3', color: '#F87171' },
                { label: 'Honeypots', value: '2', color: '#FBBF24' },
                { label: 'Isolated', value: '1', color: '#34D399' },
              ].map((s) => (
                <div key={s.label} className="bg-black/40 rounded-xl p-6 text-center border border-white/[0.04]">
                  <div className="text-3xl font-light" style={{ color: s.color }}>{s.value}</div>
                  <div className="text-xs text-white/25 mt-2 font-light tracking-wider">{s.label.toUpperCase()}</div>
                </div>
              ))}
            </div>

            {/* Terminal preview */}
            <div className="terminal text-[13px]">
              <p><span className="text-white/15">[12:45:01]</span> <span className="text-[#34D399]">DISCOVER</span> <span className="text-white/30">192.168.1.10 — Raspberry Pi (Raspbian Linux)</span></p>
              <p><span className="text-white/15">[12:45:03]</span> <span className="text-[#60A5FA]">FINGERPRINT</span> <span className="text-white/30">Linux IoT Device — TTL:64 — 3 CVEs matched</span></p>
              <p><span className="text-white/15">[12:45:05]</span> <span className="text-[#FBBF24]">RISK</span> <span className="text-white/30">Score: 72.3 (HIGH) — CVE-2023-1234, CVE-2023-2345</span></p>
              <p><span className="text-white/15">[12:45:08]</span> <span className="text-[#F87171]">ALERT</span> <span className="text-white/30">Port scan detected — 192.168.1.200 probing 15 ports</span></p>
              <p><span className="text-white/15">[12:45:10]</span> <span className="text-[#FBBF24]">DEPLOY</span> <span className="text-white/30">Cowrie SSH honeypot activated on port 2222</span></p>
              <p><span className="text-white/15">[12:45:12]</span> <span className="text-[#F87171]">ISOLATE</span> <span className="text-white/30">Device 192.168.1.200 — full quarantine enforced</span></p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* ════════════════════════════════════════════════════════════
          FINAL CTA — Enter Dashboard
          ════════════════════════════════════════════════════════════ */}
      <section className="section-gap">
        <div className="container-main text-center">
          <motion.div {...fadeUpSlow}>
            <h2 className="heading-hero mb-10">
              Enter the
              <br />
              <span className="text-white/30">Command Center</span>
            </h2>
            <Link
              to="/dashboard"
              className="inline-flex items-center gap-3 px-10 py-5 border border-white/10 text-white/70 text-sm font-light tracking-[0.15em] uppercase rounded-none hover:bg-white/[0.03] hover:border-white/20 hover:text-white transition-all duration-700"
            >
              LAUNCH DASHBOARD
              <svg className="w-4 h-4 opacity-40" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1} d="M13 7l5 5m0 0l-5 5m5-5H6" />
              </svg>
            </Link>
          </motion.div>
        </div>
      </section>

      {/* ── Footer ────────────────────────────────────────────────── */}
      <footer className="border-t border-white/[0.04] py-16 px-6">
        <div className="container-main flex flex-col md:flex-row items-center justify-between gap-6">
          <span className="label-upper tracking-[0.2em] text-white/20">NEMESIS LITE+</span>
          <p className="text-xs text-white/15 font-light">Neural Edge-based Mimicry & Entrapment System</p>
        </div>
      </footer>
    </div>
  );
}

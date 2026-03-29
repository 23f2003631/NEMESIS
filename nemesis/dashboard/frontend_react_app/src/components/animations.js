/**
 * NEMESIS Lite+ — Framer Motion Animation Presets
 * TitanGate-style scroll-triggered reveal system
 */

// ── Core easing ──────────────────────────────────────────────────────
export const easeOut = [0.22, 1, 0.36, 1];

// ── Fade + Up (primary reveal) ───────────────────────────────────────
export const fadeUp = {
  initial: { opacity: 0, y: 40 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 0.8, ease: easeOut },
};

export const fadeUpSlow = {
  initial: { opacity: 0, y: 50 },
  whileInView: { opacity: 1, y: 0 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 1.2, ease: easeOut },
};

// ── Fade only ────────────────────────────────────────────────────────
export const fadeIn = {
  initial: { opacity: 0 },
  whileInView: { opacity: 1 },
  viewport: { once: true, margin: '-80px' },
  transition: { duration: 1, ease: easeOut },
};

// ── Stagger container ────────────────────────────────────────────────
export const staggerContainer = {
  initial: {},
  whileInView: { transition: { staggerChildren: 0.08 } },
  viewport: { once: true, margin: '-80px' },
};

export const staggerItem = {
  initial: { opacity: 0, y: 30 },
  whileInView: { opacity: 1, y: 0 },
  transition: { duration: 0.7, ease: easeOut },
};

// ── Scale reveal ─────────────────────────────────────────────────────
export const scaleIn = {
  initial: { opacity: 0, scale: 0.95 },
  whileInView: { opacity: 1, scale: 1 },
  viewport: { once: true, margin: '-60px' },
  transition: { duration: 0.8, ease: easeOut },
};

// ── Hover effects ────────────────────────────────────────────────────
export const hoverGlow = {
  whileHover: { scale: 1.02, transition: { duration: 0.3 } },
};

export const hoverLift = {
  whileHover: { y: -4, transition: { duration: 0.3, ease: easeOut } },
};

// ── Staggered delay helper ───────────────────────────────────────────
export function withDelay(preset, delay) {
  return {
    ...preset,
    transition: { ...preset.transition, delay },
  };
}

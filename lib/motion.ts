import type { Transition, Variants } from "framer-motion";

/**
 * Origyn motion language: spring-physical, restrained, interruptible.
 * UI moves in 120–240ms. Big moments get a softer spring. Reduced motion
 * is honored globally via <MotionConfig reducedMotion="user"> in providers.
 */
export const transitions = {
  snappy: { type: "spring", stiffness: 420, damping: 34, mass: 0.7 },
  smooth: { type: "spring", stiffness: 240, damping: 28 },
  gentle: { type: "spring", stiffness: 130, damping: 22 },
  ease: { duration: 0.45, ease: [0.16, 1, 0.3, 1] },
  // Premium "fluid" easing (mass-like) for the landing experience.
  fluid: { duration: 0.8, ease: [0.32, 0.72, 0, 1] },
} satisfies Record<string, Transition>;

/** Heavy blur + fade-up entrance for premium scroll reveals. */
export const blurUp: Variants = {
  hidden: { opacity: 0, y: 28, filter: "blur(10px)" },
  show: {
    opacity: 1,
    y: 0,
    filter: "blur(0px)",
    transition: { duration: 0.8, ease: [0.32, 0.72, 0, 1] },
  },
};

export const blurStagger: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.08, delayChildren: 0.05 } },
};

export const fadeIn: Variants = {
  hidden: { opacity: 0 },
  show: { opacity: 1, transition: transitions.ease },
};

export const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: transitions.ease },
};

export const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.96 },
  show: { opacity: 1, scale: 1, transition: transitions.smooth },
};

export const staggerContainer: Variants = {
  hidden: {},
  show: {
    transition: { staggerChildren: 0.06, delayChildren: 0.04 },
  },
};

export const staggerItem: Variants = {
  hidden: { opacity: 0, y: 14 },
  show: { opacity: 1, y: 0, transition: transitions.ease },
};

/** Standard hover/tap feel for interactive cards & buttons. */
export const pressable = {
  whileHover: { y: -2 },
  whileTap: { scale: 0.98 },
  transition: transitions.snappy,
};

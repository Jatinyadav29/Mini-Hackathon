/**
 * Motion tokens for JS animation (Motion / GSAP). CSS durations and easings
 * live in styles/tokens.css; these mirror them in seconds, plus the springs
 * CSS can't express. Values documented in docs/DESIGN.md → Motion tokens.
 */

/** Durations in seconds. Same values as --dur-* in tokens.css. */
export const duration = {
  instant: 0.08,
  fast: 0.15,
  base: 0.25,
  slow: 0.35,
  slower: 0.6,
  count: 0.8,
} as const;

/** Cubic-bezier easings. Same values as --ease-* in tokens.css. */
export const ease = {
  glide: [0.16, 1, 0.3, 1],
  swift: [0.25, 1, 0.5, 1],
  surge: [0.76, 0, 0.24, 1],
  pop: [0.34, 1.56, 0.64, 1],
} as const;

/** Spring presets (Motion `transition={{ type: "spring", ...spring.press }}`). */
export const spring = {
  /** Hover and press feedback. */
  press: { stiffness: 400, damping: 30 },
  /** Card → slot `layoutId` flights. */
  flight: { stiffness: 260, damping: 26 },
  /** Panels and sheets settling. */
  soft: { stiffness: 170, damping: 24 },
  /** Reveal "thud" with a small overshoot (90+ cards). */
  thud: { stiffness: 520, damping: 18 },
} as const;

/** Stagger between siblings, in seconds (chemistry lines, card deals). */
export const stagger = {
  tight: 0.04,
  base: 0.08,
} as const;

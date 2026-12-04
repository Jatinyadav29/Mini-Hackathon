import { useEffect, useRef, type RefObject } from "react";
import { animate } from "motion/react";
import { duration, ease, spring } from "@/lib/motion";

/** How a card lands when it turns face up (CARD_VARIANTS[variant].reveal). */
export type RevealMotion = "thud" | "pop" | "flicker";

/**
 * Plays the variant's reveal on `ref` when `faceDown` goes from true to false:
 * thud (Obsidian, heavy spring.thud landing), pop (Halftone, overshoot from
 * small), flicker (Neon, a tube light coming on). Scale or opacity only. Pass
 * `kind: undefined` for variants without one and for reduced motion.
 */
export function useRevealMotion(
  ref: RefObject<HTMLElement | null>,
  faceDown: boolean | undefined,
  kind: RevealMotion | undefined,
) {
  const wasFaceDown = useRef(faceDown);

  useEffect(() => {
    const revealed = wasFaceDown.current === true && faceDown === false;
    wasFaceDown.current = faceDown;
    const el = ref.current;
    if (!revealed || !kind || !el) return;
    const controls =
      kind === "thud"
        ? animate(el, { scale: [1.15, 1] }, { type: "spring", ...spring.thud })
        : kind === "pop"
          ? animate(el, { scale: [0.7, 1] }, { duration: duration.slow, ease: ease.pop })
          : animate(
              el,
              { opacity: [0, 1, 0.25, 0.9, 0.4, 1] },
              { duration: duration.slower, times: [0, 0.12, 0.24, 0.4, 0.55, 1] },
            );
    return () => controls.stop();
  }, [faceDown, kind, ref]);
}

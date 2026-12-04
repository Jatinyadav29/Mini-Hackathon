import { useEffect, useRef, type RefObject } from "react";
import { animate } from "motion/react";
import { spring } from "@/lib/motion";

/**
 * Lands a card with a heavy spring (spring.thud) when `faceDown` goes from
 * true to false. Pass `enabled: false` for variants without it and for
 * reduced motion. Animates the element's scale only.
 */
export function useRevealThud(
  ref: RefObject<HTMLElement | null>,
  faceDown: boolean | undefined,
  enabled: boolean,
) {
  const wasFaceDown = useRef(faceDown);

  useEffect(() => {
    const revealed = wasFaceDown.current === true && faceDown === false;
    wasFaceDown.current = faceDown;
    if (!revealed || !enabled || !ref.current) return;
    const controls = animate(ref.current, { scale: [1.15, 1] }, { type: "spring", ...spring.thud });
    return () => controls.stop();
  }, [faceDown, enabled, ref]);
}

import { useEffect, useRef, useState } from "react";
import { animate, useReducedMotionConfig } from "motion/react";
import { duration, ease } from "@/lib/motion";

type CountUpProps = {
  value: number;
  className?: string;
};

/**
 * A number that counts from its last value to the new one (DESIGN.md → `count`). It writes the
 * text straight to the DOM, so a count is not a React render per frame. The first render shows
 * the value as is; under reduced motion every change jumps.
 */
function CountUp({ value, className }: CountUpProps) {
  const ref = useRef<HTMLSpanElement>(null);
  const shown = useRef(value);
  const reducedMotion = useReducedMotionConfig() ?? false;
  // React renders the first value only; after that the effect owns the text node.
  const [initial] = useState(value);

  useEffect(() => {
    const el = ref.current;
    const from = shown.current;
    if (!el || from === value) return;
    if (reducedMotion) {
      shown.current = value;
      el.textContent = String(value);
      return;
    }
    const controls = animate(from, value, {
      duration: duration.count,
      ease: ease.glide,
      onUpdate: (v) => {
        shown.current = Math.round(v);
        el.textContent = String(shown.current);
      },
    });
    return () => controls.stop();
  }, [value, reducedMotion]);

  return (
    <span ref={ref} className={className}>
      {initial}
    </span>
  );
}

export { CountUp };

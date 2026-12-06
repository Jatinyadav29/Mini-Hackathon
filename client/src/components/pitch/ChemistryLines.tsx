import { motion, useReducedMotionConfig } from "motion/react";
import type { ChemLink } from "@/lib/chemistry";
import { duration, ease, stagger } from "@/lib/motion";
import type { PitchSlot } from "@/types";

interface ChemistryLinesProps {
  slots: readonly PitchSlot[];
  links: readonly ChemLink[];
}

/** Stroke class and width per link strength: stronger links are brighter and thicker. */
const STROKE = [
  { className: "stroke-chem-0", width: 1.5 },
  { className: "stroke-chem-1", width: 2 },
  { className: "stroke-chem-2", width: 2.5 },
  { className: "stroke-chem-3", width: 3 },
] as const;

/**
 * Lines between linked players, drawn centre to centre under the cards in the pitch's slot area
 * (same % coordinates as the slots). No viewBox: % lengths keep the strokes in real pixels, which
 * `pathLength` needs (a stretched viewBox + non-scaling-stroke leaves the lines dashed). A line is keyed by its slots and strength, so a new or
 * changed link draws itself in (`pathLength`, staggered); one that's gone just disappears.
 * Under reduced motion they appear at once.
 */
export default function ChemistryLines({ slots, links }: ChemistryLinesProps) {
  const reducedMotion = useReducedMotionConfig();
  const at = new Map(slots.map((slot) => [slot.id, slot]));

  return (
    <svg aria-hidden className="pointer-events-none absolute inset-0 size-full overflow-visible">
      {links.map(({ from, to, strength }, i) => {
        const a = at.get(from);
        const b = at.get(to);
        if (!a || !b) return null;
        const stroke = STROKE[strength] ?? STROKE[0];
        return (
          <motion.line
            key={`${from}-${to}-${strength}`}
            data-link={`${from}-${to}`}
            data-strength={strength}
            x1={`${a.x}%`}
            y1={`${a.y}%`}
            x2={`${b.x}%`}
            y2={`${b.y}%`}
            className={stroke.className}
            strokeWidth={stroke.width}
            strokeLinecap="round"
            initial={reducedMotion ? false : { pathLength: 0, opacity: 0 }}
            animate={{ pathLength: 1, opacity: 0.85 }}
            transition={{
              duration: duration.slower,
              ease: ease.glide,
              delay: i * stagger.tight,
            }}
          />
        );
      })}
    </svg>
  );
}

import { motion, useReducedMotionConfig } from "motion/react";
import PlayerCard from "@/components/cards/PlayerCard";
import { duration, ease } from "@/lib/motion";
import type { Player } from "@/types";

const FLOAT_SECONDS = 5;

/**
 * An `lg` card that rises in, then floats slowly over a soft floor shadow that shrinks as
 * it lifts (CARD_DESIGNS.md: showcase). Still under reduced motion.
 */
export default function ShowcaseCard({ player }: { player: Player }) {
  const reducedMotion = useReducedMotionConfig();
  const float = reducedMotion
    ? undefined
    : {
        duration: FLOAT_SECONDS,
        ease: "easeInOut" as const,
        repeat: Infinity,
        delay: duration.slower,
      };

  return (
    <div className="relative flex flex-col items-center pt-2 pb-6">
      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: duration.slower, ease: ease.glide }}
      >
        <motion.div animate={float && { y: [0, -10, 0] }} transition={float}>
          <PlayerCard player={player} size="lg" />
        </motion.div>
      </motion.div>
      <motion.span
        aria-hidden
        className="absolute bottom-1 h-4 w-48 rounded-[50%] bg-black/60 blur-md"
        animate={float && { scaleX: [1, 0.82, 1], opacity: [0.9, 0.6, 0.9] }}
        transition={float}
      />
    </div>
  );
}

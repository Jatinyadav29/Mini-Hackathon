import { useEffect, useState, type CSSProperties } from "react";
import { motion } from "motion/react";
import { RANK_LABEL, RankBadge } from "@/components/ui/RankBadge";
import { playCue } from "@/features/sound/engine";
import { isRankUp, squadRank } from "@/features/squads/collection";
import { ease } from "@/lib/motion";
import { cn } from "@/lib/utils";

/**
 * The squad's rank on the HUD, from its OVR so far. When a pick lifts it to a higher rank it
 * plays the Rank up moment (DESIGN.md): the emblem pops, a glow blooms behind it, a shine
 * sweeps across and the rank-up cue plays. It doesn't block anything, so there is nothing to
 * skip. Under reduced motion the pop and bloom scale are dropped and the shine is off.
 */
export default function SquadRank({ ovr, className }: { ovr: number; className?: string }) {
  const rank = ovr > 0 ? squadRank(ovr) : null;
  // Previous rank kept in state and compared during render (React's "adjust state on prop
  // change" pattern), so a rank up re-keys the badge in the same render.
  const [seen, setSeen] = useState(rank);
  const [burst, setBurst] = useState(0);
  if (rank !== seen) {
    setSeen(rank);
    if (isRankUp(seen, rank)) setBurst((b) => b + 1);
  }

  useEffect(() => {
    if (burst > 0) playCue("rankUp");
  }, [burst]);

  return (
    <div className={cn("flex min-h-11 items-center justify-between gap-3", className)}>
      <p className="hud-label text-dim">Squad rank</p>
      {rank ? (
        <span
          className="relative inline-flex"
          style={{ "--bloom": `var(--rank-${rank})` } as CSSProperties}
        >
          {burst > 0 && (
            <motion.span
              key={`bloom-${burst}`}
              aria-hidden
              data-testid="rank-bloom"
              className="pointer-events-none absolute top-0 left-0 size-11 rounded-full bg-[radial-gradient(circle,var(--bloom),transparent_70%)]"
              initial={{ opacity: 0, scale: 0.5 }}
              animate={{ opacity: [0, 0.9, 0], scale: [0.5, 1.7, 2.1] }}
              transition={{ duration: 1.2, ease: ease.glide, times: [0, 0.25, 1] }}
            />
          )}
          <motion.span
            key={burst}
            className="relative inline-flex origin-left"
            initial={burst > 0 ? { scale: 0.6 } : false}
            animate={{ scale: 1 }}
            transition={{ duration: 0.45, ease: ease.pop }}
          >
            <RankBadge rank={rank} glow={burst > 0} shineOnce={burst > 0} />
          </motion.span>
        </span>
      ) : (
        <span className="hud-label text-dim">Unranked</span>
      )}
      <span className="sr-only" role="status">
        {burst > 0 && rank ? `Rank up: ${RANK_LABEL[rank]}` : ""}
      </span>
    </div>
  );
}

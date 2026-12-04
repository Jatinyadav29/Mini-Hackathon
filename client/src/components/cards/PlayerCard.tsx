import { useRef } from "react";
import { motion, useInView, useReducedMotion } from "motion/react";
import { cn } from "@/lib/utils";
import type { CardVariant, Player } from "@/types";
import CardBack from "./CardBack";
import CardEmbers from "./CardEmbers";
import CardFront from "./CardFront";
import { CARD_VARIANTS, resolveVariant, type CardSize } from "./cardVariants";
import { usePointerTilt } from "./usePointerTilt";
import { useRevealThud } from "./useRevealThud";
import "@/styles/cards/base.css";
import "@/styles/cards/shapes.css";
import "@/styles/cards/forged.css";
import "@/styles/cards/chrome.css";
import "@/styles/cards/crown.css";
import "@/styles/cards/prism.css";
import "@/styles/cards/obsidian.css";

export interface PlayerCardProps {
  player: Player;
  /** Card design. Resolved from the player (DB value, then rating) when omitted. */
  variant?: CardVariant;
  /** mini 64×88 (pitch chip) · sm 120×168 · md 180×252 · lg 300×420. */
  size?: CardSize;
  /** Pointer tilt + glare. Defaults to on except for `mini`; always off on touch and with reduced motion. */
  interactive?: boolean;
  /** Pass a boolean to render the back face (draft reveal). Leave unset for cards that never flip. */
  faceDown?: boolean;
  selected?: boolean;
  /** Motion shared-layout id, for the card → slot flight. */
  layoutId?: string;
  className?: string;
}

/**
 * The player card (docs/CARD_DESIGNS.md). Every variant shares this anatomy;
 * a variant only restyles it through `[data-variant]` CSS. Styling: styles/cards/.
 */
const PlayerCard = ({
  player,
  variant,
  size = "md",
  interactive = size !== "mini",
  faceDown,
  selected = false,
  layoutId,
  className,
}: PlayerCardProps) => {
  const resolved = variant ?? resolveVariant(player);
  const meta = CARD_VARIANTS[resolved];
  const { ref, active, handlers } = usePointerTilt<HTMLDivElement>({ enabled: interactive });
  const frontRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotion();
  // Idle loops (embers, touch shimmer) run only on screen (DESIGN.md: pause off-screen effects).
  const inView = useInView(ref, { margin: "120px" });
  const ambient = inView && !reducedMotion && size !== "mini";
  useRevealThud(frontRef, faceDown, Boolean(meta.revealThud) && !reducedMotion);
  const label = faceDown
    ? "Face-down card"
    : `${player.name}, ${player.positions[0]}, ${player.rating} rated, ${player.nation}`;

  return (
    <motion.div
      ref={ref}
      layoutId={layoutId}
      role="img"
      aria-label={label}
      data-variant={resolved}
      data-shape={meta.shape}
      data-size={size}
      data-selected={selected || undefined}
      data-face-down={faceDown || undefined}
      data-tilt={active || undefined}
      data-ambient={ambient || undefined}
      className={cn("player-card", className)}
      {...handlers}
    >
      <div className="card-tilt">
        <div ref={frontRef} className="card-face card-front">
          <CardFront player={player} size={size} />
          {meta.layers.embers && size !== "mini" && <CardEmbers />}
          <span className="card-shine" aria-hidden />
          {meta.layers.streak && <span className="card-streak" aria-hidden />}
          <span className="card-glare" aria-hidden />
        </div>
        {faceDown !== undefined && (
          <div className="card-face card-back">
            <CardBack />
          </div>
        )}
      </div>
    </motion.div>
  );
};

export default PlayerCard;

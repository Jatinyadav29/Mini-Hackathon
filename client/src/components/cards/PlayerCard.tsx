import { useRef, type CSSProperties } from "react";
import { motion, useInView, useReducedMotionConfig } from "motion/react";
import { cn } from "@/lib/utils";
import type { CardVariant, Player } from "@/types";
import CardBack from "./CardBack";
import CardBackdrop from "./CardBackdrop";
import CardEmbers from "./CardEmbers";
import CardFront from "./CardFront";
import CardSparkles from "./CardSparkles";
import { CARD_VARIANTS, resolveVariant, type CardSize } from "./cardVariants";
import { nationTheme } from "./nationPalette";
import { usePointerTilt } from "./usePointerTilt";
import { useRevealMotion } from "./useRevealMotion";
import "@/styles/cards/base.css";
import "@/styles/cards/shapes.css";
import "@/styles/cards/forged.css";
import "@/styles/cards/chrome.css";
import "@/styles/cards/crown.css";
import "@/styles/cards/prism.css";
import "@/styles/cards/obsidian.css";
import "@/styles/cards/neon.css";
import "@/styles/cards/marble.css";
import "@/styles/cards/frost.css";
import "@/styles/cards/nation.css";
import "@/styles/cards/halftone.css";

export interface PlayerCardProps {
  player: Player;
  /** Card design. Resolved from the player (DB value, then rating) when omitted. */
  variant?: CardVariant;
  /** mini 64×88 (pitch chip) · sm 120×168 · md 180×252 · lg 300×420. */
  size?: CardSize;
  /**
   * Fill the width of the nearest size container (`@container`) instead of the size's fixed
   * width. The layout stays the size's (pitch slots use a fluid `mini`).
   */
  fluid?: boolean;
  /** Pointer tilt + glare. Defaults to on except for `mini`; always off on touch and with reduced motion. */
  interactive?: boolean;
  /**
   * Idle loops while on screen (embers, holo drift, sparkles, spinning borders). Turn off in
   * dense grids such as the player picker, so dozens of cards don't animate at once.
   */
  ambient?: boolean;
  /** Pass a boolean to render the back face (draft reveal). Leave unset for cards that never flip. */
  faceDown?: boolean;
  selected?: boolean;
  /** Motion shared-layout id, for the card → slot flight. */
  layoutId?: string;
  className?: string;
}

/** Nation colours as CSS vars; dark ink keeps the face from shading towards black. */
const nationStyle = (t: ReturnType<typeof nationTheme>): CSSProperties =>
  ({
    "--n1": t.n1,
    "--n2": t.n2,
    "--n3": t.n3,
    "--nation-ink": t.ink,
    "--card-shade": t.ink === "#ffffff" ? "35%" : "8%",
  }) as CSSProperties;

/**
 * The player card (docs/CARD_DESIGNS.md). Every variant shares this anatomy;
 * a variant only restyles it through `[data-variant]` CSS. Styling: styles/cards/.
 */
const PlayerCard = ({
  player,
  variant,
  size = "md",
  fluid = false,
  interactive = size !== "mini",
  ambient: ambientProp = true,
  faceDown,
  selected = false,
  layoutId,
  className,
}: PlayerCardProps) => {
  const resolved = variant ?? resolveVariant(player);
  const meta = CARD_VARIANTS[resolved];
  const { ref, active, handlers } = usePointerTilt<HTMLDivElement>({ enabled: interactive });
  const frontRef = useRef<HTMLDivElement>(null);
  const reducedMotion = useReducedMotionConfig();
  // Idle loops (embers, touch shimmer) run only on screen (DESIGN.md: pause off-screen effects).
  const inView = useInView(ref, { margin: "120px" });
  const ambient = ambientProp && inView && !reducedMotion && size !== "mini";
  useRevealMotion(frontRef, faceDown, reducedMotion ? undefined : meta.reveal);
  const nation = resolved === "nation" ? nationTheme(player) : null;
  const { layers } = meta;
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
      data-fluid={fluid || undefined}
      data-selected={selected || undefined}
      data-face-down={faceDown || undefined}
      data-tilt={active || undefined}
      data-ambient={ambient || undefined}
      style={nation ? nationStyle(nation) : undefined}
      className={cn("player-card", className)}
      {...handlers}
    >
      <div className="card-tilt">
        <div ref={frontRef} className="card-face card-front">
          {layers.echo && player.imageUrl && (
            <img className="card-echo" src={player.imageUrl} alt="" aria-hidden draggable={false} />
          )}
          {layers.backdrop && <CardBackdrop slices={layers.backdrop} />}
          {layers.watermark && nation && (
            <span className="card-watermark" aria-hidden>
              {nation.code}
            </span>
          )}
          <CardFront player={player} size={size} />
          {layers.sparkles && size !== "mini" && <CardSparkles />}
          {layers.embers && size !== "mini" && <CardEmbers />}
          <span className="card-shine" aria-hidden />
          {layers.streak && <span className="card-streak" aria-hidden />}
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

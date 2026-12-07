import type { CSSProperties } from "react";
import { cn } from "@/lib/utils";

export type Rank = "bronze" | "silver" | "gold" | "elite" | "legend";

export const RANK_LABEL: Record<Rank, string> = {
  bronze: "Bronze",
  silver: "Silver",
  gold: "Gold",
  elite: "Elite",
  legend: "Legend",
};

const SIZE = {
  sm: { emblem: "size-8 text-sm", label: "text-[0.75rem]" },
  md: { emblem: "size-11 text-lg", label: "hud-label" },
  lg: { emblem: "size-16 text-2xl", label: "text-base" },
} as const;

type RankBadgeProps = {
  rank: Rank;
  /** Number inside the emblem (division, level). Omit for a bare emblem. */
  level?: number;
  /** Text beside the emblem. Default the rank's name; pass null to hide. */
  label?: string | null;
  size?: keyof typeof SIZE;
  /** Rarity glow around the emblem (for the highlighted / newly earned rank). */
  glow?: boolean;
  /** Sweep the shine once on mount (rank up); re-key the badge to replay it. */
  shineOnce?: boolean;
  className?: string;
};

const HEX = "[clip-path:polygon(25%_0,75%_0,100%_50%,75%_100%,25%_100%,0_50%)]";

/**
 * A rank / rarity emblem: a faceted hexagon in the rank colour with the level
 * in its ink, plus a label. Glow uses a filter drop-shadow, so it follows the
 * hexagon. Shines once on hover when it sits inside a focusable parent.
 */
function RankBadge({
  rank,
  level,
  label,
  size = "md",
  glow = false,
  shineOnce = false,
  className,
}: RankBadgeProps) {
  const s = SIZE[size];
  const text = label === undefined ? RANK_LABEL[rank] : label;
  const style = {
    "--rank-c": `var(--rank-${rank})`,
    "--rank-ink": `var(--rank-${rank}-ink)`,
  } as CSSProperties;

  return (
    <span
      data-slot="rank-badge"
      data-rank={rank}
      data-shine-once={shineOnce || undefined}
      className={cn("hud-shine-host inline-flex items-center gap-2.5", className)}
      style={style}
      aria-label={level != null ? `${RANK_LABEL[rank]} ${level}` : RANK_LABEL[rank]}
      role="img"
    >
      <span
        aria-hidden
        className={cn(
          "relative grid shrink-0 place-items-center",
          s.emblem,
          glow && "drop-shadow-[0_0_10px_var(--rank-c)]",
        )}
      >
        {/* Outer facet: rank colour, lit from the top. */}
        <span
          className={cn(
            "absolute inset-0 bg-linear-to-b from-[color-mix(in_oklab,var(--rank-c),white_45%)] via-(--rank-c) to-[color-mix(in_oklab,var(--rank-c),black_45%)]",
            HEX,
          )}
        />
        {/* Inner facet: a darker bevel ring so the emblem reads as cut, not flat. */}
        <span
          className={cn(
            "absolute inset-[13%] overflow-hidden bg-linear-to-b from-[color-mix(in_oklab,var(--rank-c),black_18%)] to-(--rank-c)",
            HEX,
          )}
        >
          {/* Specular band across the top facet: reads as metal, not flat paint. */}
          <span className="absolute inset-0 bg-linear-to-b from-white/45 via-white/5 via-40% to-transparent" />
          <span className="hud-shine" />
        </span>
        {level != null && (
          <span className="relative font-display leading-none font-extrabold text-(--rank-ink) nums-tabular">
            {level}
          </span>
        )}
      </span>
      {text && (
        <span
          aria-hidden
          className={cn(
            "font-display leading-none font-bold tracking-[0.1em] text-(--rank-c) uppercase",
            s.label,
          )}
        >
          {text}
        </span>
      )}
    </span>
  );
}

export { RankBadge };

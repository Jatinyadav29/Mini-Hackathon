import { useId, type CSSProperties } from "react";
import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import PlayerCard from "@/components/cards/PlayerCard";
import { resolveVariant } from "@/components/cards/cardVariants";
import { HudPanel } from "@/components/ui/HudPanel";
import { RankBadge } from "@/components/ui/RankBadge";
import { StatReadout } from "@/components/ui/StatReadout";
import { featuredPlayers } from "@/features/squads/collection";
import { cn } from "@/lib/utils";
import {
  placeRank,
  scoreLabel,
  scoreUnit,
  type LeaderboardEntry,
  type LeaderboardPeriod,
  type LeaderboardSort,
} from "../leaderboard";

/** Wide screens: 2nd, 1st, 3rd, with 1st standing taller. Phones keep the list order. */
const PLACE_LAYOUT = ["md:order-2", "md:order-1 md:mt-10", "md:order-3 md:mt-16"];

interface PodiumSpotProps {
  entry: LeaderboardEntry;
  /** Position on the podium (0–2), which can differ from `entry.rank` on ties. */
  place: number;
  sort: LeaderboardSort;
  period: LeaderboardPeriod;
  variants: Variants;
}

/**
 * A top-three squad: place emblem (gold, silver, bronze), its star card (captain or best player)
 * in the squad's card theme, the name and maker, and the score it ranks on. The whole spot links
 * to the squad.
 */
export default function PodiumSpot({ entry, place, sort, period, variants }: PodiumSpotProps) {
  const { squad, rank, score } = entry;
  const titleId = useId();
  const medal = placeRank(rank) ?? "bronze";
  const star = featuredPlayers(squad, 1)[0];
  const captainId = squad.captainSlot
    ? squad.slots.find((s) => s.slotId === squad.captainSlot)?.player?.id
    : undefined;

  return (
    <motion.li variants={variants} data-tick className={cn("flex min-w-0", PLACE_LAYOUT[place])}>
      <article
        aria-labelledby={titleId}
        style={{ "--glow-c": `var(--rank-${medal})` } as CSSProperties}
        className="group/spot relative w-full outline-offset-4 outline-ring has-[a:focus-visible]:outline-2"
      >
        <HudPanel
          tone={medal === "gold" ? "gold" : "brand"}
          feature={rank === 1}
          pad="none"
          className="flex h-full flex-col transition-[translate,filter] duration-(--dur-fast) ease-swift group-hover/spot:-translate-y-0.5 group-hover/spot:drop-shadow-[0_0_18px_color-mix(in_oklab,var(--glow-c),transparent_55%)] motion-reduce:group-hover/spot:translate-y-0"
        >
          <div className="relative m-2 mb-0 flex aspect-[16/9] items-center justify-center overflow-hidden bg-sunken [--cut:12px] chamfer md:aspect-[4/3]">
            <div
              aria-hidden
              className="absolute top-1/2 left-1/2 aspect-square w-[75%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--glow-c),transparent_55%),transparent)]"
            />
            {star && (
              <div className="@container relative w-[30%] md:w-[42%]" aria-hidden>
                <PlayerCard
                  player={star}
                  variant={resolveVariant(star, {
                    theme: squad.cardTheme ?? "auto",
                    captain: star.id === captainId,
                  })}
                  size="sm"
                  fluid
                  interactive={false}
                  ambient={false}
                />
              </div>
            )}
            <RankBadge
              rank={medal}
              level={rank}
              label={null}
              size="lg"
              glow={rank === 1}
              className="absolute top-3 left-3"
            />
          </div>

          <div className="flex flex-1 flex-col p-5 pt-4">
            <p className="hud-label text-dim">
              by <span className="text-fg">{squad.owner.name}</span> · {squad.formation}
            </p>
            <h2 id={titleId} className="mt-1.5 min-w-0">
              <Link
                to={`/squad/${squad.id}`}
                className="block truncate display-game text-[1.75rem] leading-tight text-fg outline-none after:absolute after:inset-0 after:content-['']"
              >
                {squad.name}
              </Link>
            </h2>
            <StatReadout
              label={scoreLabel(sort, period)}
              value={score}
              unit={scoreUnit(sort)}
              tone={rank === 1 ? "gold" : "volt"}
              className="mt-4"
            />
          </div>
        </HudPanel>
      </article>
    </motion.li>
  );
}

import { useId, useState, type CSSProperties } from "react";
import { Link } from "react-router";
import { motion, type Variants } from "motion/react";
import {
  ChevronRightIcon,
  GlobeIcon,
  HeartIcon,
  LockIcon,
  MessageSquareIcon,
  Trash2Icon,
} from "lucide-react";
import PlayerCard from "@/components/cards/PlayerCard";
import { resolveVariant } from "@/components/cards/cardVariants";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { HudPanel } from "@/components/ui/HudPanel";
import { RANK_LABEL } from "@/components/ui/RankBadge";
import { StatReadout } from "@/components/ui/StatReadout";
import PitchMarkings from "@/features/marketing/components/PitchMarkings";
import { MAX_SQUAD_CHEMISTRY } from "@/lib/chemistry";
import { cn } from "@/lib/utils";
import type { Squad } from "@/types";
import { featuredPlayers, squadRank } from "../collection";

/** Fan slots, left to right; the star (captain or best player) stands in the middle. */
const FAN = [
  "left-[30%] top-[56%] z-10 w-[27%] -rotate-10",
  "left-1/2 top-1/2 z-20 w-[33%]",
  "left-[70%] top-[56%] z-10 w-[27%] rotate-10",
];
/** featuredPlayers order (star first) → fan order (star in the middle). */
const FAN_ORDER = [1, 0, 2];

const MODE_LABEL: Record<Squad["mode"], string> = {
  free: "Free build",
  draft: "Draft",
  budget: "Budget",
};

interface SquadTileProps {
  squad: Squad;
  variants: Variants;
  /**
   * Owned tiles (the collection) show the visibility chip and Delete. Without `onDelete` the
   * tile is a community card: who made it, likes and comments.
   */
  onDelete?: () => void;
  deleting?: boolean;
}

/**
 * A saved squad as a collectible tile: its best three cards fanned over faint pitch markings in
 * the squad's own card theme, a rarity badge and rim glow from its OVR (`squadRank`), the name,
 * OVR and chemistry readouts. The whole tile links to the viewer; Delete sits above the link and
 * asks first. Community tiles swap Delete for the maker and the like and comment counts.
 */
export default function SquadTile({ squad, deleting = false, onDelete, variants }: SquadTileProps) {
  const owned = onDelete !== undefined;
  const titleId = useId();
  const [confirm, setConfirm] = useState(false);
  const rank = squadRank(squad.ovr);
  const featured = featuredPlayers(squad);
  const captainId = squad.captainSlot
    ? squad.slots.find((s) => s.slotId === squad.captainSlot)?.player?.id
    : undefined;
  const filled = squad.slots.filter((s) => s.player).length;

  return (
    <motion.li variants={variants} data-tick className="flex min-w-0">
      <article
        aria-labelledby={titleId}
        style={{ "--glow-c": `var(--rank-${rank})` } as CSSProperties}
        className="group/tile relative w-full outline-offset-4 outline-ring has-[a:focus-visible]:outline-2"
      >
        <HudPanel
          tone={rank === "bronze" || rank === "silver" ? "brand" : rank}
          pad="none"
          className="flex h-full flex-col transition-[translate,filter] duration-(--dur-fast) ease-swift group-hover/tile:-translate-y-0.5 group-hover/tile:drop-shadow-[0_0_18px_color-mix(in_oklab,var(--glow-c),transparent_55%)] motion-reduce:group-hover/tile:translate-y-0"
        >
          {/* Art: a sunken, chamfered window onto the pitch with the fan. */}
          <div className="relative m-2 mb-0 aspect-[16/10] overflow-hidden bg-sunken [--cut:12px] chamfer">
            <div
              aria-hidden
              className="absolute top-1/2 left-1/2 aspect-square w-[70%] -translate-1/2 rounded-full bg-[radial-gradient(closest-side,color-mix(in_oklab,var(--glow-c),transparent_62%),transparent)]"
            />
            <PitchMarkings className="pointer-events-none absolute inset-x-0 bottom-0 h-[70%] w-full opacity-70" />
            {FAN_ORDER.map((index, slot) => {
              const player = featured[index];
              if (!player) return null;
              return (
                <div
                  key={player.id}
                  className={cn("@container absolute -translate-1/2", FAN[slot])}
                  aria-hidden
                >
                  <PlayerCard
                    player={player}
                    variant={resolveVariant(player, {
                      theme: squad.cardTheme ?? "auto",
                      captain: player.id === captainId,
                    })}
                    size="sm"
                    fluid
                    interactive={false}
                    ambient={false}
                  />
                </div>
              );
            })}
            <Badge variant={rank} className="absolute top-2.5 left-3.5">
              {RANK_LABEL[rank]}
            </Badge>
            {owned && (
              <Badge variant="outline" className="absolute top-2.5 right-2.5">
                {squad.visibility === "public" ? (
                  <GlobeIcon data-icon="inline-start" aria-hidden />
                ) : (
                  <LockIcon data-icon="inline-start" aria-hidden />
                )}
                {squad.visibility === "public" ? "Public" : "Private"}
              </Badge>
            )}
          </div>

          <div className="flex flex-1 flex-col p-5 pt-4">
            <p className="hud-label text-dim">
              {MODE_LABEL[squad.mode] ?? "Squad"} · {squad.formation} ·{" "}
              {new Date(squad.createdAt).toLocaleDateString()}
            </p>
            <h2 id={titleId} className="mt-1.5 min-w-0">
              {/* Stretched link: the whole tile opens the squad. */}
              <Link
                to={`/squad/${squad.id}`}
                className="block truncate display-game text-[1.75rem] leading-tight text-fg outline-none after:absolute after:inset-0 after:content-['']"
              >
                {squad.name}
              </Link>
            </h2>

            <div className="mt-4 grid grid-cols-3 gap-3">
              <StatReadout label="OVR" value={squad.ovr} tone="gold" size="sm" />
              <StatReadout
                label="Chem"
                value={squad.chemistry}
                unit={`/ ${MAX_SQUAD_CHEMISTRY}`}
                tone="volt"
                size="sm"
              />
              <StatReadout label="Players" value={filled} unit="/ 11" size="sm" />
            </div>

            <div className="mt-auto flex min-h-10 items-center justify-between gap-2 border-t border-line pt-4">
              {!owned ? (
                <>
                  <span className="min-w-0 truncate hud-label text-dim">
                    by <span className="text-fg">{squad.owner.name}</span>
                  </span>
                  <span className="flex shrink-0 items-center gap-3.5 hud-label text-dim [&_svg]:size-4">
                    <span className="flex items-center gap-1.5">
                      <HeartIcon aria-hidden />
                      <span className="tabular-nums">{squad.likesCount}</span>
                      <span className="sr-only">{squad.likesCount === 1 ? "like" : "likes"}</span>
                    </span>
                    <span className="flex items-center gap-1.5">
                      <MessageSquareIcon aria-hidden />
                      <span className="tabular-nums">{squad.commentsCount ?? 0}</span>
                      <span className="sr-only">
                        {squad.commentsCount === 1 ? "comment" : "comments"}
                      </span>
                    </span>
                  </span>
                </>
              ) : confirm ? (
                <div
                  role="group"
                  aria-label={`Delete ${squad.name}?`}
                  className="relative z-10 flex w-full flex-wrap items-center justify-end gap-2 text-sm"
                >
                  <span className="mr-auto text-dim">Delete this squad?</span>
                  <Button size="sm" variant="ghost" autoFocus onClick={() => setConfirm(false)}>
                    Keep
                  </Button>
                  <Button size="sm" variant="destructive" disabled={deleting} onClick={onDelete}>
                    {deleting ? "Deleting…" : "Delete"}
                  </Button>
                </div>
              ) : (
                <>
                  <span
                    aria-hidden
                    className="flex items-center gap-1 hud-label text-dim group-hover/tile:text-fg"
                  >
                    View squad
                    <ChevronRightIcon className="size-4 transition-transform duration-(--dur-fast) ease-swift group-hover/tile:translate-x-1 motion-reduce:group-hover/tile:translate-x-0" />
                  </span>
                  <Button
                    size="sm"
                    variant="ghost"
                    onClick={() => setConfirm(true)}
                    aria-label={`Delete ${squad.name}`}
                    className="relative z-10 text-dim hover:text-danger"
                  >
                    <Trash2Icon data-icon="inline-start" aria-hidden />
                    Delete
                  </Button>
                </>
              )}
            </div>
          </div>
        </HudPanel>
      </article>
    </motion.li>
  );
}
